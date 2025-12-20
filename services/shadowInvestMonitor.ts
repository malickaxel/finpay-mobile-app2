/**
 * Shadow Invest Monitor Service
 * Monitors and detects when Shadow Invest rules should be triggered
 */

import * as Location from 'expo-location';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ShadowInvestRule,
  PetitesMonnaiRule,
  LocationRule,
  GrossesSommesRule,
  ClimateRule,
  RuleTriggerEvent,
  getMotivationalMessage,
} from '../types/shadowInvest';

// Weather service
import { getWeatherData, WeatherData } from './weatherService';

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Check if a Petites Monnaies rule should be triggered
 */
export function checkPetitesMonnaiRule(
  rule: PetitesMonnaiRule,
  transactionAmount: number
): RuleTriggerEvent | null {
  if (!rule.enabled) return null;

  // Calculate small change
  const remainder = transactionAmount % rule.config.threshold;

  if (remainder > 0) {
    return {
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: 'petites_monnaies',
      timestamp: Date.now(),
      suggestedAmount: remainder,
      context: {
        transactionAmount,
        threshold: rule.config.threshold,
        smallChange: remainder,
      },
    };
  }

  return null;
}

/**
 * Check if a Location rule should be triggered
 */
export async function checkLocationRule(
  rule: LocationRule,
  currentLocation?: { latitude: number; longitude: number }
): Promise<RuleTriggerEvent | null> {
  if (!rule.enabled) return null;

  // Get current location if not provided
  let location = currentLocation;
  if (!location) {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return null;
      }

      const currentPos = await Location.getCurrentPositionAsync({});
      location = {
        latitude: currentPos.coords.latitude,
        longitude: currentPos.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  // Calculate distance from rule location
  const distance = calculateDistance(
    location.latitude,
    location.longitude,
    rule.config.latitude,
    rule.config.longitude
  );

  console.log(`[ShadowInvest] Checking rule "${rule.name}": distance = ${Math.round(distance)}m (target radius = ${rule.config.radius}m)`);

  // Check if within radius
  if (distance <= rule.config.radius) {
    console.log(`[ShadowInvest] Rule "${rule.name}" TRIGGERED!`);
    const suggestedAmount =
      rule.config.investmentMode === 'fixed_amount'
        ? rule.config.fixedAmount
        : undefined;

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: 'location',
      timestamp: Date.now(),
      suggestedAmount,
      context: {
        currentLocation: location,
        targetLocation: {
          latitude: rule.config.latitude,
          longitude: rule.config.longitude,
        },
        distance,
        placeName: rule.config.placeName,
        investmentMode: rule.config.investmentMode,
      },
    };
  }

  return null;
}

/**
 * Check if a Grosses Sommes rule should be triggered
 */
export function checkGrossesSommesRule(
  rule: GrossesSommesRule,
  receivedAmount: number
): RuleTriggerEvent | null {
  if (!rule.enabled) return null;

  if (receivedAmount >= rule.config.minAmount) {
    return {
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: 'grosses_sommes',
      timestamp: Date.now(),
      suggestedAmount: rule.config.investmentAmount,
      context: {
        receivedAmount,
        minAmount: rule.config.minAmount,
        investmentAmount: rule.config.investmentAmount,
      },
    };
  }

  return null;
}

/**
 * Check if a Climate rule should be triggered
 */
export async function checkClimateRule(
  rule: ClimateRule,
  currentWeather?: WeatherData
): Promise<RuleTriggerEvent | null> {
  if (!rule.enabled) return null;

  // Get weather data if not provided
  let weather = currentWeather;
  if (!weather) {
    try {
      // Get current location first
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({});
      weather = await getWeatherData(
        location.coords.latitude,
        location.coords.longitude
      );
    } catch (error) {
      console.error('Error getting weather:', error);
      return null;
    }
  }

  // Check if weather condition matches
  let conditionMet = false;

  switch (rule.config.condition) {
    case 'rain':
      conditionMet = weather.isRaining;
      break;
    case 'hot':
      conditionMet =
        rule.config.temperatureThreshold !== undefined &&
        weather.temperature >= rule.config.temperatureThreshold;
      break;
    case 'cold':
      conditionMet =
        rule.config.temperatureThreshold !== undefined &&
        weather.temperature <= rule.config.temperatureThreshold;
      break;
  }

  if (conditionMet) {
    const suggestedAmount =
      rule.config.investmentMode === 'fixed_amount'
        ? rule.config.fixedAmount
        : undefined;

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: 'climate',
      timestamp: Date.now(),
      suggestedAmount,
      context: {
        weather,
        condition: rule.config.condition,
        temperatureThreshold: rule.config.temperatureThreshold,
        investmentMode: rule.config.investmentMode,
      },
    };
  }

  return null;
}

/**
 * Check all rules and return triggered events
 */
export async function checkAllRules(
  rules: ShadowInvestRule[],
  context?: {
    transactionAmount?: number;
    receivedAmount?: number;
    currentLocation?: { latitude: number; longitude: number };
    currentWeather?: WeatherData;
  }
): Promise<RuleTriggerEvent[]> {
  const triggers: RuleTriggerEvent[] = [];

  for (const rule of rules) {
    try {
      let trigger: RuleTriggerEvent | null = null;

      switch (rule.type) {
        case 'petites_monnaies':
          if (context?.transactionAmount !== undefined) {
            trigger = checkPetitesMonnaiRule(rule, context.transactionAmount);
          }
          break;

        case 'location':
          trigger = await checkLocationRule(rule, context?.currentLocation);
          break;

        case 'grosses_sommes':
          if (context?.receivedAmount !== undefined) {
            trigger = checkGrossesSommesRule(rule, context.receivedAmount);
          }
          break;

        case 'climate':
          trigger = await checkClimateRule(rule, context?.currentWeather);
          break;
      }

      if (trigger) {
        triggers.push(trigger);
      }
    } catch (error) {
      console.error(`Error checking rule ${rule.id}:`, error);
    }
  }

  return triggers;
}

/**
 * Send push notification for rule trigger
 */
export async function sendRuleTriggerNotification(
  trigger: RuleTriggerEvent,
  rule: ShadowInvestRule,
  isAuto: boolean = false
): Promise<void> {
  try {
    // ... (permission logic remains)
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permission denied');
      return;
    }

    // Get persuasive message
    const message = getMotivationalMessage(rule, trigger.suggestedAmount, trigger.context);

    // Schedule notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: isAuto ? `✅ Investissement Auto : ${trigger.ruleName}` : `🎯 ${trigger.ruleName}`,
        body: isAuto
          ? `Comme convenu, nous avons investi ${trigger.suggestedAmount?.toLocaleString()} FCFA pour vous ! 🎉`
          : message,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: {
          type: 'shadow_invest_trigger',
          trigger,
          isAuto: isAuto,
        },
      },
      trigger: null, // Send immediately
    });
  } catch (error) {
    console.error('Error sending notification:', error);
  }
}

/**
 * Start monitoring location-based rules
 * Returns a subscription that should be removed when done
 */
export async function startLocationMonitoring(
  rules: ShadowInvestRule[],
  onTrigger: (trigger: RuleTriggerEvent) => void
): Promise<Location.LocationSubscription | null> {
  // Filter location rules
  const locationRules = rules.filter(
    (rule): rule is LocationRule => rule.type === 'location' && rule.enabled
  );

  if (locationRules.length === 0) {
    return null;
  }

  // Request permissions (Foreground)
  const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
  if (fgStatus !== 'granted') {
    console.log('Foreground location permission denied');
    return null;
  }


  // Start watching position
  // Note: watchPositionAsync works in foreground and temporarily in background.
  // For permanent background monitoring, Location.startLocationUpdatesAsync + TaskManager is required.
  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 15000, // Check more frequently (15s)
      distanceInterval: 10, // Or when moved 10 meters (more precise)
    },
    async (location) => {
      const currentLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // Check all location rules
      console.log(`[ShadowInvest] Monitoring ${locationRules.length} active location rules (accuracy: ${location.coords.accuracy}m)...`);
      for (const rule of locationRules) {
        const trigger = await checkLocationRule(rule, currentLocation);
        if (trigger) {
          onTrigger(trigger);
        }
      }
    }
  );

  return subscription;
}

/**
 * Start monitoring weather-based rules
 * Returns an interval ID that should be cleared when done
 */
export async function startWeatherMonitoring(
  rules: ShadowInvestRule[],
  onTrigger: (trigger: RuleTriggerEvent) => void
): Promise<NodeJS.Timeout | null> {
  // Filter climate rules
  const climateRules = rules.filter(
    (rule): rule is ClimateRule => rule.type === 'climate' && rule.enabled
  );

  if (climateRules.length === 0) {
    return null;
  }

  // Check weather every 30 minutes
  const checkWeather = async () => {
    try {
      // Get current location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const location = await Location.getCurrentPositionAsync({});
      const weather = await getWeatherData(
        location.coords.latitude,
        location.coords.longitude
      );

      // Check all climate rules
      for (const rule of climateRules) {
        const trigger = await checkClimateRule(rule, weather);
        if (trigger) {
          onTrigger(trigger);
        }
      }
    } catch (error) {
      console.error('Error in weather monitoring:', error);
    }
  };

  // Initial check
  await checkWeather();

  // Set up interval
  const intervalId = setInterval(checkWeather, 30 * 60 * 1000); // 30 minutes

  return intervalId;
}

// --- Background Task Configuration ---
export const LOCATION_TASK_NAME = 'shadow-invest-location-task';

/**
 * Background task definition for location tracking
 * This must be defined at the top level (outside of any component)
 */
try {
  TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
    if (error) {
      console.error(`[ShadowInvest-BG] Task error: ${error.message}`);
      return;
    }

    if (data) {
      const { locations } = data;
      const location = locations[0];

      if (location) {
        console.log(`[ShadowInvest-BG] New location: ${location.coords.latitude}, ${location.coords.longitude}`);

        try {
          // 1. Get rules and status from storage
          const [rulesJson, enabledJson, balanceJson] = await Promise.all([
            AsyncStorage.getItem('@finpay:shadowInvestRules'),
            AsyncStorage.getItem('@finpay:shadowInvestEnabled'),
            AsyncStorage.getItem('@finpay:balance'),
          ]);

          if (enabledJson !== 'true' || !rulesJson) {
            return;
          }

          const rules: ShadowInvestRule[] = JSON.parse(rulesJson);
          let balance = balanceJson ? parseFloat(balanceJson) : 0;

          const currentLocation = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          // 2. Filter rules
          const locationRules = rules.filter(
            (rule): rule is LocationRule => rule.type === 'location' && rule.enabled
          );
          const climateRules = rules.filter(
            (rule): rule is ClimateRule => rule.type === 'climate' && rule.enabled
          );

          let modified = false;

          // 3. Check Location Rules
          for (const rule of locationRules) {
            const cooldownPeriod = 10 * 60 * 1000;

            if (rule.lastTriggered) {
              const lastTriggered = new Date(rule.lastTriggered).getTime();
              if (Date.now() - lastTriggered < cooldownPeriod) {
                continue;
              }
            }

            const trigger = await checkLocationRule(rule, currentLocation);
            if (trigger) {
              console.log(`[ShadowInvest-BG] TRIGGERED RULE (LOC): ${rule.name}`);

              let finalTrigger = { ...trigger };
              if (rule.config.investmentMode === 'small_change') {
                const smallChange = balance % 1000;
                finalTrigger.suggestedAmount = smallChange > 0 ? smallChange : 500;
              }

              const isAuto = rule.executionMode === 'auto';

              if (isAuto && finalTrigger.suggestedAmount) {
                // AUTO INVEST LOGIC
                const amount = finalTrigger.suggestedAmount;
                if (balance >= amount) {
                  // 1. Update Balance
                  const newBalance = balance - amount;
                  await AsyncStorage.setItem('@finpay:balance', newBalance.toString());
                  balance = newBalance; // update local balance for next rules in same loop

                  // 2. Add Investment
                  const investmentsStr = await AsyncStorage.getItem('@finpay:investments');
                  const investments = investmentsStr ? JSON.parse(investmentsStr) : [];
                  const newInvestment = {
                    id: Date.now().toString(),
                    type: rule.name,
                    amount: amount,
                    date: new Date().toISOString(),
                    status: 'completed',
                    shadowInvest: true,
                    context: rule.type === 'location' ? rule.config.placeName : rule.type
                  };
                  investments.unshift(newInvestment);
                  await AsyncStorage.setItem('@finpay:investments', JSON.stringify(investments));

                  // 3. Send confirmation notification
                  await sendRuleTriggerNotification(finalTrigger, rule, true);
                } else {
                  // Insufficient balance, send manual reminder instead or skip
                  await sendRuleTriggerNotification(finalTrigger, rule, false);
                }
              } else {
                // MANUAL REMINDER
                await sendRuleTriggerNotification(finalTrigger, rule, false);
              }

              const ruleIndex = rules.findIndex(r => r.id === rule.id);
              if (ruleIndex !== -1) {
                rules[ruleIndex].triggerCount++;
                rules[ruleIndex].lastTriggered = new Date().toISOString();
                modified = true;
              }
            }
          }

          // 4. Check Climate Rules (in Background)
          if (climateRules.length > 0) {
            // Background weather cooldown check to avoid API spam (e.g. max once every 30 mins in BG)
            const lastWeatherCheck = await AsyncStorage.getItem('@finpay:lastBackgroundWeatherCheck');
            const now = Date.now();
            const weatherCooldown = 30 * 60 * 1000;

            if (!lastWeatherCheck || now - parseInt(lastWeatherCheck, 10) >= weatherCooldown) {
              console.log('[ShadowInvest-BG] Checking weather rules...');
              const weather = await getWeatherData(currentLocation.latitude, currentLocation.longitude);
              await AsyncStorage.setItem('@finpay:lastBackgroundWeatherCheck', now.toString());

              for (const rule of climateRules) {
                // Rule-specific cooldown (1 hour for climate usually makes more sense)
                const ruleCooldown = 60 * 60 * 1000;
                if (rule.lastTriggered) {
                  const lastTriggered = new Date(rule.lastTriggered).getTime();
                  if (now - lastTriggered < ruleCooldown) continue;
                }

                const trigger = await checkClimateRule(rule, weather);
                if (trigger) {
                  console.log(`[ShadowInvest-BG] TRIGGERED RULE (CLIMATE): ${rule.name}`);

                  let finalTrigger = { ...trigger };
                  if (rule.config.investmentMode === 'small_change') {
                    const smallChange = balance % 1000;
                    finalTrigger.suggestedAmount = smallChange > 0 ? smallChange : 500;
                  }

                  const isAuto = rule.executionMode === 'auto';

                  if (isAuto && finalTrigger.suggestedAmount) {
                    const amount = finalTrigger.suggestedAmount;
                    if (balance >= amount) {
                      const newBalance = balance - amount;
                      await AsyncStorage.setItem('@finpay:balance', newBalance.toString());
                      balance = newBalance;

                      const investmentsStr = await AsyncStorage.getItem('@finpay:investments');
                      const investments = investmentsStr ? JSON.parse(investmentsStr) : [];
                      investments.unshift({
                        id: Date.now().toString(),
                        type: rule.name,
                        amount: amount,
                        date: new Date().toISOString(),
                        status: 'completed',
                        shadowInvest: true,
                        context: 'Météo'
                      });
                      await AsyncStorage.setItem('@finpay:investments', JSON.stringify(investments));

                      await sendRuleTriggerNotification(finalTrigger, rule, true);
                    } else {
                      await sendRuleTriggerNotification(finalTrigger, rule, false);
                    }
                  } else {
                    await sendRuleTriggerNotification(finalTrigger, rule, false);
                  }

                  const ruleIndex = rules.findIndex(r => r.id === rule.id);
                  if (ruleIndex !== -1) {
                    rules[ruleIndex].triggerCount++;
                    rules[ruleIndex].lastTriggered = new Date().toISOString();
                    modified = true;
                  }
                }
              }
            }
          }

          // 4. Save updated rules if modified
          if (modified) {
            await AsyncStorage.setItem('@finpay:shadowInvestRules', JSON.stringify(rules));
          }

        } catch (err) {
          console.error('[ShadowInvest-BG] Error processing background location:', err);
        }
      }
    }
  });
} catch (e) {
  console.log('[ShadowInvest] Background task definition failed (expected in some environments):', e);
}
