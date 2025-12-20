"use client"

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Platform } from 'react-native'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import { ShadowInvestSettings as NewShadowInvestSettings, ShadowInvestRule, LocationRule, RuleTriggerEvent, getMotivationalMessage } from "../types/shadowInvest"
import { startLocationMonitoring, startWeatherMonitoring, sendRuleTriggerNotification, LOCATION_TASK_NAME } from "../services/shadowInvestMonitor"
import * as TaskManager from 'expo-task-manager'
import * as Location from 'expo-location'

// Types
export interface Challenge {
  id: string
  name: string
  description: string
  duration: number
  targetAmount: number
  currentDay: number
  currentAmount: number
  isActive: boolean
  reward: string
  startDate?: string
}

export interface Transaction {
  id: string
  amount: number
  description: string
  category: string | null
  date: string
  timestamp: number
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earned: boolean
  earnedDate?: string
  color: string
}

export interface Investment {
  id: string
  type: string
  amount: number
  date: string
  status: "pending" | "completed"
  shadowInvest?: boolean
  location?: string
  context?: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "challenge" | "investment"
  read: boolean
  timestamp: number
}

export interface BudgetCategory {
  id: string
  name: string
  limit: number
  spent: number
  icon: string
  color: string
}

// Legacy interface for backward compatibility
export interface ShadowInvestSettings {
  enabled: boolean
  maxAmountPerDay: number
  minAmount: number
  maxAmount: number
  locations: string[]
  contexts: string[]
  lastInvestDate?: string
  todayInvested?: number
}

// Export the new type as well
export type { NewShadowInvestSettings, ShadowInvestRule }

interface DataContextType {
  // Challenges
  challenges: Challenge[]
  setChallenges: (challenges: Challenge[]) => void
  updateChallenge: (id: string, updates: Partial<Challenge>) => void

  // Transactions
  transactions: Transaction[]
  setTransactions: (transactions: Transaction[]) => void
  addTransaction: (transaction: Transaction) => void

  // Badges
  badges: Badge[]
  setBadges: (badges: Badge[]) => void
  earnBadge: (badgeId: string) => void

  // Investments
  investments: Investment[]
  setInvestments: (investments: Investment[]) => void
  addInvestment: (investment: Investment) => void

  // Notifications
  notifications: Notification[]
  setNotifications: (notifications: Notification[]) => void
  addNotification: (notification: Omit<Notification, "id" | "timestamp">) => void
  markNotificationAsRead: (id: string) => void
  deleteNotification: (id: string) => void
  deleteAllNotifications: () => void

  // Budget
  budgetCategories: BudgetCategory[]
  setBudgetCategories: (categories: BudgetCategory[]) => void
  updateBudgetCategory: (id: string, updates: Partial<BudgetCategory>) => void

  // Shadow Invest (legacy)
  shadowInvestSettings: ShadowInvestSettings
  setShadowInvestSettings: (settings: ShadowInvestSettings) => void

  // Shadow Invest V2 (rule-based)
  shadowInvestRules: ShadowInvestRule[]
  setShadowInvestRules: (rules: ShadowInvestRule[]) => void
  addShadowInvestRule: (rule: ShadowInvestRule) => void
  updateShadowInvestRule: (id: string, updates: Partial<ShadowInvestRule>) => void
  deleteShadowInvestRule: (id: string) => void
  shadowInvestEnabled: boolean
  setShadowInvestEnabled: (enabled: boolean) => void

  // Balance
  balance: number
  setBalance: (balance: number) => void

  // Logs for monitoring
  logs: string[]
  addLog: (message: string) => void

  // Loading
  isLoading: boolean
}

const DataContext = createContext<DataContextType | undefined>(undefined)

const STORAGE_KEYS = {
  CHALLENGES: "@finpay:challenges",
  TRANSACTIONS: "@finpay:transactions",
  BADGES: "@finpay:badges",
  INVESTMENTS: "@finpay:investments",
  NOTIFICATIONS: "@finpay:notifications",
  BUDGET: "@finpay:budget",
  SHADOW_INVEST: "@finpay:shadowInvest",
  SHADOW_INVEST_RULES: "@finpay:shadowInvestRules",
  SHADOW_INVEST_ENABLED: "@finpay:shadowInvestEnabled",
  BALANCE: "@finpay:balance",
}

export function DataProvider({ children, isAuthenticated }: { children: ReactNode, isAuthenticated?: boolean }) {
  const [challenges, setChallengesState] = useState<Challenge[]>([])
  const [transactions, setTransactionsState] = useState<Transaction[]>([])
  const [badges, setBadgesState] = useState<Badge[]>([])
  const [investments, setInvestmentsState] = useState<Investment[]>([])
  const [notifications, setNotificationsState] = useState<Notification[]>([])
  const [budgetCategories, setBudgetCategoriesState] = useState<BudgetCategory[]>([])
  const [shadowInvestSettings, setShadowInvestSettingsState] = useState<ShadowInvestSettings>({
    enabled: true,
    maxAmountPerDay: 10000,
    minAmount: 1,
    maxAmount: 5000,
    locations: ["Restaurant", "Supermarket", "Shopping"],
    contexts: ["Before spending", "After transaction"],
  })
  const [shadowInvestRules, setShadowInvestRulesState] = useState<ShadowInvestRule[]>([])
  const [shadowInvestEnabled, setShadowInvestEnabledState] = useState<boolean>(true)
  const [balance, setBalanceState] = useState<number>(47000)
  const [logs, setLogs] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load data on mount
  useEffect(() => {
    loadAllData()
  }, [])

  // Save data when it changes
  useEffect(() => {
    if (!isLoading) {
      saveAllData()
    }
  }, [challenges, transactions, badges, investments, notifications, budgetCategories, shadowInvestSettings, shadowInvestRules, shadowInvestEnabled, balance, isLoading])

  // Shadow Invest Monitoring
  const rulesRef = useRef(shadowInvestRules);

  // Update rulesRef whenever shadowInvestRules changes
  useEffect(() => {
    rulesRef.current = shadowInvestRules;
  }, [shadowInvestRules]);

  useEffect(() => {
    let locationSubscription: any = null;
    let weatherInterval: any = null;

    const startMonitoring = async () => {
      // ONLY start monitoring if user is authenticated AND Shadow Invest is enabled
      if (isAuthenticated && shadowInvestEnabled && shadowInvestRules.length > 0) {
        console.log("[ShadowInvest] Starting monitoring services (Authenticated)...");

        // 1. Location Monitoring
        locationSubscription = await startLocationMonitoring(
          shadowInvestRules,
          async (trigger: RuleTriggerEvent) => {
            const rule = rulesRef.current.find(r => r.id === trigger.ruleId);

            // Cooldown check (10 minutes as requested by user)
            if (rule?.lastTriggered) {
              const lastTriggered = new Date(rule.lastTriggered).getTime();
              const now = Date.now();
              const cooldownMs = 10 * 60 * 1000;
              if (now - lastTriggered < cooldownMs) {
                const remainingSec = Math.ceil((cooldownMs - (now - lastTriggered)) / 1000);
                const remainingMin = Math.ceil(remainingSec / 60);
                console.log(`[ShadowInvest] Cooldown active for "${rule.name}" (${remainingMin}m remaining)`);
                return;
              }
            }

            // Calculate small change from balance if needed (remainder relative to 1000)
            let finalTrigger = { ...trigger };
            const config = rule?.config as any;
            if (config?.investmentMode === 'small_change') {
              const smallChange = balance % 1000;
              finalTrigger.suggestedAmount = smallChange > 0 ? smallChange : 500;
            }

            const isAuto = rule?.executionMode === 'auto';
            const amount = finalTrigger.suggestedAmount || 500;

            if (isAuto && balance >= amount && rule) {
              // AUTO INVEST
              setBalance(balance - amount);
              addInvestment({
                id: Date.now().toString(),
                type: rule.name,
                amount: amount,
                date: new Date().toISOString(),
                status: 'completed',
                shadowInvest: true,
                context: rule.type === 'location' ? (rule.config as any).placeName : 'Automatique'
              });

              sendRuleTriggerNotification(finalTrigger, rule, true);
              addNotification({
                title: `✅ Investissement Auto : ${rule.name}`,
                message: `Nous avons investi ${amount} FCFA pour vous à ${rule.type === 'location' ? (rule.config as any).placeName : 'proximité'} !`,
                type: "investment",
                read: false,
              });
              addLog(`Auto-Invest: ${rule.name} - ${amount} FCFA`);
            } else {
              // MANUAL / REMINDER
              if (rule) {
                sendRuleTriggerNotification(finalTrigger, rule, false);
                addNotification({
                  title: `🎯 ${finalTrigger.ruleName}`,
                  message: getMotivationalMessage(rule, amount, finalTrigger.context),
                  type: "investment",
                  read: false,
                });
              }
            }

            addLog(`Déclenché (${rule?.type}): ${finalTrigger.ruleName}`);
            updateShadowInvestRule(finalTrigger.ruleId, {
              triggerCount: (rule?.triggerCount || 0) + 1,
              lastTriggered: new Date().toISOString()
            });
          }
        );

        // 2. Weather Monitoring
        weatherInterval = await startWeatherMonitoring(
          shadowInvestRules,
          async (trigger: RuleTriggerEvent) => {
            const rule = rulesRef.current.find(r => r.id === trigger.ruleId);

            // Cooldown check (weather check every 30m, but rule might have specific needs)
            if (rule?.lastTriggered) {
              const lastTriggered = new Date(rule.lastTriggered).getTime();
              const now = Date.now();
              const cooldownMs = 10 * 60 * 1000;
              if (now - lastTriggered < cooldownMs) return;
            }

            let finalTrigger = { ...trigger };
            const config = rule?.config as any;
            if (config?.investmentMode === 'small_change') {
              const smallChange = balance % 1000;
              finalTrigger.suggestedAmount = smallChange > 0 ? smallChange : 500;
            }

            const isAuto = rule?.executionMode === 'auto';
            const amount = finalTrigger.suggestedAmount || 500;

            if (isAuto && balance >= amount && rule) {
              // AUTO INVEST
              setBalance(balance - amount);
              addInvestment({
                id: Date.now().toString(),
                type: rule.name,
                amount: amount,
                date: new Date().toISOString(),
                status: 'completed' as const,
                shadowInvest: true,
                context: 'Météo'
              });

              sendRuleTriggerNotification(finalTrigger, rule, true);
              addNotification({
                title: `✅ Investissement Auto : ${rule.name}`,
                message: `Comme il pleut/fait chaud, nous avons investi ${amount} FCFA pour vous ! 🎉`,
                type: "investment",
                read: false,
              });
              addLog(`Auto-Invest: ${rule.name} - ${amount} FCFA`);
            } else {
              // MANUAL / REMINDER
              if (rule) {
                sendRuleTriggerNotification(finalTrigger, rule, false);
                addNotification({
                  title: `🎯 ${finalTrigger.ruleName}`,
                  message: getMotivationalMessage(rule, amount, finalTrigger.context),
                  type: "investment",
                  read: false,
                });
              }
            }

            addLog(`Déclenché (Météo): ${finalTrigger.ruleName}`);
            updateShadowInvestRule(finalTrigger.ruleId, {
              triggerCount: (rule?.triggerCount || 0) + 1,
              lastTriggered: new Date().toISOString()
            });
          }
        );
        // 3. Background Monitoring
        try {
          const isTaskManagerAvailable = await TaskManager.isAvailableAsync();

          // Sur iOS, Expo Go ne supporte pas le background location car il n'a pas les clés Info.plist nécessaires.
          // On ne tente l'activation que si on n'est pas dans Expo Go ou si on est sur Android.
          const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
          const shouldSkipBG = Platform.OS === 'ios' && isExpoGo;

          if (isTaskManagerAvailable && !shouldSkipBG) {
            const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
            if (bgStatus === 'granted') {
              await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
                accuracy: Location.Accuracy.High,
                timeInterval: 15000,
                distanceInterval: 10,
                foregroundService: {
                  notificationTitle: "Shadow Invest actif",
                  notificationBody: "Optimisation de vos investissements en cours.",
                  notificationColor: "#FF6B35"
                },
                pausesUpdatesAutomatically: false,
              });
              console.log("[ShadowInvest] Background location updates started");
            } else {
              console.log("[ShadowInvest] Background location permission denied");
            }
          } else if (shouldSkipBG) {
            console.log("[ShadowInvest] Expo Go iOS détecté : le suivi en arrière-plan nécessite un 'Development Build' complet pour fonctionner.");
          } else {
            console.log("[ShadowInvest] TaskManager not available, skipping background updates");
          }
        } catch (e) {
          console.error("[ShadowInvest] Could not start background updates:", e);
        }
      }
    };

    startMonitoring();

    return () => {
      if (locationSubscription) {
        console.log("[ShadowInvest] Stopping location monitoring...");
        locationSubscription.remove();
      }
      if (weatherInterval) {
        console.log("[ShadowInvest] Stopping weather monitoring...");
        clearInterval(weatherInterval);
      }

      // Stop background updates as well
      const stopBackground = async () => {
        try {
          const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
          if (isRegistered) {
            await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
            console.log("[ShadowInvest] Background location updates stopped");
          }
        } catch (e) {
          // Task might not be registered
        }
      };
      stopBackground();
    };
  }, [shadowInvestEnabled, shadowInvestRules.length, isAuthenticated]);

  const loadAllData = async () => {
    try {
      const [
        challengesData,
        transactionsData,
        badgesData,
        investmentsData,
        notificationsData,
        budgetData,
        shadowInvestData,
        shadowInvestRulesData,
        shadowInvestEnabledData,
        balanceData,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.CHALLENGES),
        AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
        AsyncStorage.getItem(STORAGE_KEYS.BADGES),
        AsyncStorage.getItem(STORAGE_KEYS.INVESTMENTS),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.BUDGET),
        AsyncStorage.getItem(STORAGE_KEYS.SHADOW_INVEST),
        AsyncStorage.getItem(STORAGE_KEYS.SHADOW_INVEST_RULES),
        AsyncStorage.getItem(STORAGE_KEYS.SHADOW_INVEST_ENABLED),
        AsyncStorage.getItem(STORAGE_KEYS.BALANCE),
      ])

      if (challengesData) setChallengesState(JSON.parse(challengesData))
      if (transactionsData) setTransactionsState(JSON.parse(transactionsData))
      if (badgesData) setBadgesState(JSON.parse(badgesData))
      if (investmentsData) setInvestmentsState(JSON.parse(investmentsData))
      if (notificationsData) setNotificationsState(JSON.parse(notificationsData))
      if (budgetData) {
        const parsedBudget = JSON.parse(budgetData)
        // Mettre à jour les couleurs vertes et violettes existantes
        const updatedBudget = parsedBudget.map((cat: BudgetCategory) => {
          if (cat.color === "#00D9C0" || cat.color === "#8B9FFF") {
            // Remplacer vert et violet par bleu ou orange selon le nom
            if (cat.name === "Alimentation") {
              return { ...cat, color: "#1E1E2D" }
            } else {
              return { ...cat, color: cat.color === "#00D9C0" ? "#1E1E2D" : "#FF6B35" }
            }
          }
          return cat
        })
        setBudgetCategoriesState(updatedBudget)
      }
      if (shadowInvestData) setShadowInvestSettingsState(JSON.parse(shadowInvestData))
      if (shadowInvestRulesData) setShadowInvestRulesState(JSON.parse(shadowInvestRulesData))
      if (shadowInvestEnabledData) setShadowInvestEnabledState(JSON.parse(shadowInvestEnabledData))
      if (balanceData) setBalanceState(parseFloat(balanceData))

      // Initialize default data if empty
      if (!badgesData) {
        const defaultBadges: Badge[] = [
          { id: "1", name: "Premier Pas", description: "Complétez votre premier défi", icon: "footsteps", earned: false, color: "#00D9C0" },
          { id: "2", name: "Épargnant", description: "Épargnez pendant 7 jours", icon: "calendar", earned: false, color: "#8B9FFF" },
          { id: "3", name: "Investisseur", description: "Faites votre premier investissement", icon: "trending-up", earned: false, color: "#FF6B35" },
          { id: "4", name: "Budget Master", description: "Respectez votre budget 30 jours", icon: "checkmark-circle", earned: false, color: "#FFD93D" },
          { id: "5", name: "Shadow Investor", description: "Utilisez Shadow Invest 10 fois", icon: "flash", earned: false, color: "#1E1E2D" },
        ]
        setBadgesState(defaultBadges)
      }

      if (!budgetData) {
        const defaultBudget: BudgetCategory[] = [
          { id: "1", name: "Transport", limit: 50000, spent: 28000, icon: "car-outline", color: "#FF6B35" },
          { id: "2", name: "Alimentation", limit: 100000, spent: 2000, icon: "fast-food-outline", color: "#1E1E2D" },
        ]
        setBudgetCategoriesState(defaultBudget)
      }

      setIsLoading(false)
    } catch (error) {
      console.error("Error loading data:", error)
      setIsLoading(false)
    }
  }

  const saveAllData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.CHALLENGES, JSON.stringify(challenges)),
        AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions)),
        AsyncStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges)),
        AsyncStorage.setItem(STORAGE_KEYS.INVESTMENTS, JSON.stringify(investments)),
        AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications)),
        AsyncStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(budgetCategories)),
        AsyncStorage.setItem(STORAGE_KEYS.SHADOW_INVEST, JSON.stringify(shadowInvestSettings)),
        AsyncStorage.setItem(STORAGE_KEYS.SHADOW_INVEST_RULES, JSON.stringify(shadowInvestRules)),
        AsyncStorage.setItem(STORAGE_KEYS.SHADOW_INVEST_ENABLED, JSON.stringify(shadowInvestEnabled)),
        AsyncStorage.setItem(STORAGE_KEYS.BALANCE, balance.toString()),
      ])
    } catch (error) {
      console.error("Error saving data:", error)
    }
  }

  const setChallenges = (newChallenges: Challenge[]) => {
    setChallengesState(newChallenges)
  }

  const updateChallenge = (id: string, updates: Partial<Challenge>) => {
    setChallengesState((prev) =>
      prev.map((challenge) =>
        challenge.id === id ? { ...challenge, ...updates } : challenge
      )
    )
  }

  const setTransactions = (newTransactions: Transaction[]) => {
    setTransactionsState(newTransactions)
  }

  const addTransaction = (transaction: Transaction) => {
    setTransactionsState((prev) => [transaction, ...prev])
  }

  const setBadges = (newBadges: Badge[]) => {
    setBadgesState(newBadges)
  }

  const earnBadge = (badgeId: string) => {
    setBadgesState((prev) =>
      prev.map((badge) =>
        badge.id === badgeId && !badge.earned
          ? { ...badge, earned: true, earnedDate: new Date().toISOString() }
          : badge
      )
    )
  }

  const setInvestments = (newInvestments: Investment[]) => {
    setInvestmentsState(newInvestments)
  }

  const addInvestment = (investment: Investment) => {
    setInvestmentsState((prev) => [investment, ...prev])
  }

  const setNotifications = (newNotifications: Notification[]) => {
    setNotificationsState(newNotifications)
  }

  const addNotification = (notification: Omit<Notification, "id" | "timestamp">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: Date.now(),
    }
    setNotificationsState((prev) => [newNotification, ...prev])
  }

  const markNotificationAsRead = (id: string) => {
    setNotificationsState((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    )
  }

  const deleteNotification = (id: string) => {
    setNotificationsState((prev) => prev.filter((notif) => notif.id !== id))
  }

  const deleteAllNotifications = () => {
    setNotificationsState([])
  }

  const setBudgetCategories = (newCategories: BudgetCategory[]) => {
    setBudgetCategoriesState(newCategories)
  }

  const updateBudgetCategory = (id: string, updates: Partial<BudgetCategory>) => {
    setBudgetCategoriesState((prev) =>
      prev.map((category) =>
        category.id === id ? { ...category, ...updates } : category
      )
    )
  }

  const setShadowInvestSettings = (settings: ShadowInvestSettings) => {
    setShadowInvestSettingsState(settings)
  }

  const setShadowInvestRules = (rules: ShadowInvestRule[]) => {
    setShadowInvestRulesState(rules)
  }

  const addShadowInvestRule = (rule: ShadowInvestRule) => {
    setShadowInvestRulesState((prev) => [...prev, rule])
  }

  const updateShadowInvestRule = (id: string, updates: Partial<ShadowInvestRule>) => {
    setShadowInvestRulesState((prev) =>
      prev.map((rule) =>
        rule.id === id ? ({ ...rule, ...updates } as ShadowInvestRule) : rule
      )
    )
  }

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev].slice(0, 50));
    console.log(`[ShadowInvest Log] ${message}`);
  }

  const deleteShadowInvestRule = (id: string) => {
    setShadowInvestRulesState((prev) => prev.filter((rule) => rule.id !== id))
  }

  const setShadowInvestEnabled = (enabled: boolean) => {
    setShadowInvestEnabledState(enabled)
  }

  const setBalance = (newBalance: number) => {
    setBalanceState(newBalance)
  }

  return (
    <DataContext.Provider
      value={{
        challenges,
        setChallenges,
        updateChallenge,
        transactions,
        setTransactions,
        addTransaction,
        badges,
        setBadges,
        earnBadge,
        investments,
        setInvestments,
        addInvestment,
        notifications,
        setNotifications,
        addNotification,
        markNotificationAsRead,
        deleteNotification,
        deleteAllNotifications,
        budgetCategories,
        setBudgetCategories,
        updateBudgetCategory,
        shadowInvestSettings,
        setShadowInvestSettings,
        shadowInvestRules,
        setShadowInvestRules,
        addShadowInvestRule,
        updateShadowInvestRule,
        deleteShadowInvestRule,
        shadowInvestEnabled,
        setShadowInvestEnabled,
        balance,
        setBalance,
        logs,
        addLog,
        isLoading,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}




