"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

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
  
  // Shadow Invest
  shadowInvestSettings: ShadowInvestSettings
  setShadowInvestSettings: (settings: ShadowInvestSettings) => void
  
  // Balance
  balance: number
  setBalance: (balance: number) => void
  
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
  BALANCE: "@finpay:balance",
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [challenges, setChallengesState] = useState<Challenge[]>([])
  const [transactions, setTransactionsState] = useState<Transaction[]>([])
  const [badges, setBadgesState] = useState<Badge[]>([])
  const [investments, setInvestmentsState] = useState<Investment[]>([])
  const [notifications, setNotificationsState] = useState<Notification[]>([])
  const [budgetCategories, setBudgetCategoriesState] = useState<BudgetCategory[]>([])
  const [shadowInvestSettings, setShadowInvestSettingsState] = useState<ShadowInvestSettings>({
    enabled: true,
    maxAmountPerDay: 1000,
    minAmount: 100,
    maxAmount: 500,
    locations: ["Restaurant", "Supermarket", "Shopping"],
    contexts: ["Before spending", "After transaction"],
  })
  const [balance, setBalanceState] = useState<number>(47000)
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
  }, [challenges, transactions, badges, investments, notifications, budgetCategories, shadowInvestSettings, balance, isLoading])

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
        balanceData,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.CHALLENGES),
        AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
        AsyncStorage.getItem(STORAGE_KEYS.BADGES),
        AsyncStorage.getItem(STORAGE_KEYS.INVESTMENTS),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.BUDGET),
        AsyncStorage.getItem(STORAGE_KEYS.SHADOW_INVEST),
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
        balance,
        setBalance,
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




