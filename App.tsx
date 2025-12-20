import React, { useState, useEffect, useRef } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { Ionicons } from '@expo/vector-icons'
import { Image, ActivityIndicator, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { UserProvider } from './contexts/UserContext'
import { DataProvider } from './contexts/DataContext'
import * as Notifications from 'expo-notifications'

// Auth Screens
import PhoneInputScreen from './screens/auth/PhoneInputScreen'
import OTPScreen from './screens/auth/OTPScreen'
import NameInputScreen from './screens/auth/NameInputScreen'

// Onboarding
import OnboardingScreen from './screens/onboarding/OnboardingScreen'

// Main Screens
import HomeScreen from './screens/main/HomeScreen'
import ChatbotScreen from './screens/main/ChatbotScreen'
import BudgetScreen from './screens/main/BudgetScreen'
import InvestScreen from './screens/main/InvestScreen'
import BadgesScreen from './screens/main/BadgesScreen'
import SimulatorScreen from './screens/main/SimulatorScreen'
import ChallengesScreen from './screens/main/ChallengesScreen'
import CategorizationScreen from './screens/main/CategorizationScreen'
import NotificationsScreen from './screens/main/NotificationsScreen'

// Configure notifications to show alerts even when the app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, // Deprecated, using banners/list instead
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()
const MainStack = createNativeStackNavigator()

function MainStackNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="HomeTabs" component={MainTabs} />
      <MainStack.Screen name="Simulateur" component={SimulatorScreen} />
      <MainStack.Screen name="Defis" component={ChallengesScreen} />
      <MainStack.Screen name="Categorisation" component={CategorizationScreen} />
      <MainStack.Screen name="Investir" component={InvestScreen} />
      <MainStack.Screen name="Badges" component={BadgesScreen} />
      <MainStack.Screen name="Budget" component={BudgetScreen} />
      <MainStack.Screen name="Notifications" component={NotificationsScreen} />
    </MainStack.Navigator>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Chatbot') {
            return (
              <Image
                source={require('./assets/slide3.png')}
                style={{
                  width: size + 4,
                  height: size + 4,
                  tintColor: focused ? '#FF6B35' : '#8E8E93',
                }}
                resizeMode="contain"
              />
            )
          }

          let iconName: keyof typeof Ionicons.glyphMap

          switch (route.name) {
            case 'Accueil':
              iconName = focused ? 'home' : 'home-outline'
              break
            case 'Budget':
              iconName = focused ? 'pie-chart' : 'pie-chart-outline'
              break
            case 'Investir':
              iconName = focused ? 'trending-up' : 'trending-up-outline'
              break
            case 'Badges':
              iconName = focused ? 'trophy' : 'trophy-outline'
              break
            default:
              iconName = 'home-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Accueil" component={HomeScreen} />
      <Tab.Screen name="Chatbot" component={ChatbotScreen} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Investir" component={InvestScreen} />
      <Tab.Screen name="Badges" component={BadgesScreen} />
    </Tab.Navigator>
  )
}

const AUTH_STORAGE_KEY = '@finpay:auth_state'
const ONBOARDING_STORAGE_KEY = '@finpay:onboarding_completed'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const navigationRef = useRef<any>(null)

  // Charger l'état d'authentification au démarrage
  useEffect(() => {
    loadAuthState()
  }, [])

  // Handle notification clicks
  useEffect(() => {
    const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data;
      if (data.type === 'shadow_invest_trigger') {
        // Use a small delay to ensure navigation is ready
        setTimeout(() => {
          navigationRef.current?.navigate('MainApp', {
            screen: 'HomeTabs',
            params: {
              screen: 'Investir',
              params: {
                trigger: data.trigger,
                isAuto: data.isAuto,
                autoShowShadowInvest: !data.isAuto // Only show modal if NOT auto
              }
            }
          });
        }, 500);
      }
    };

    // Listener for when app is running
    const subscription = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);

    // Check for initial notification on cold start
    Notifications.getLastNotificationResponseAsync().then(response => {
      if (response) {
        handleNotificationResponse(response);
      }
    });

    return () => subscription.remove();
  }, [isLoading]);

  const loadAuthState = async () => {
    try {
      const [authState, onboardingState] = await Promise.all([
        AsyncStorage.getItem(AUTH_STORAGE_KEY),
        AsyncStorage.getItem(ONBOARDING_STORAGE_KEY),
      ])

      if (authState === 'true') {
        setIsAuthenticated(true)
      }

      if (onboardingState === 'true') {
        setHasCompletedOnboarding(true)
      }
    } catch (error) {
      console.error('Error loading auth state:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAuthComplete = async () => {
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true')
      setIsAuthenticated(true)
    } catch (error) {
      console.error('Error saving auth state:', error)
    }
  }

  const handleOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
      setHasCompletedOnboarding(true)
    } catch (error) {
      console.error('Error saving onboarding state:', error)
    }
  }

  // Afficher un loader pendant le chargement
  if (isLoading) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' }}>
          <ActivityIndicator size="large" color="#FF6B35" />
        </View>
      </SafeAreaProvider>
    )
  }

  return (
    <SafeAreaProvider>
      <UserProvider>
        <DataProvider isAuthenticated={isAuthenticated}>
          <NavigationContainer ref={navigationRef}>
            <StatusBar style="auto" />

            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {!isAuthenticated ? (
                <>
                  <Stack.Screen name="PhoneInput">
                    {(props: any) => (
                      <PhoneInputScreen {...props} onComplete={() => { }} />
                    )}
                  </Stack.Screen>

                  <Stack.Screen name="OTP">
                    {(props: any) => (
                      <OTPScreen {...props} onComplete={() => { }} />
                    )}
                  </Stack.Screen>

                  <Stack.Screen name="NameInput">
                    {(props: any) => (
                      <NameInputScreen
                        {...props}
                        onComplete={handleAuthComplete}
                      />
                    )}
                  </Stack.Screen>
                </>
              ) : !hasCompletedOnboarding ? (
                <Stack.Screen name="Onboarding">
                  {(props: any) => (
                    <OnboardingScreen
                      {...props}
                      onComplete={handleOnboardingComplete}
                    />
                  )}
                </Stack.Screen>
              ) : (
                <Stack.Screen name="MainApp" component={MainStackNavigator} />
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </DataProvider>
      </UserProvider>
    </SafeAreaProvider>
  )
}
