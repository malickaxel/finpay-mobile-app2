"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

interface UserContextType {
  userName: string
  phoneNumber: string
  setUserName: (name: string) => void
  setPhoneNumber: (phone: string) => void
  logout: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

const USER_NAME_KEY = '@finpay:user_name'
const USER_PHONE_KEY = '@finpay:user_phone'

export function UserProvider({ children }: { children: ReactNode }) {
  const [userName, setUserNameState] = useState("")
  const [phoneNumber, setPhoneNumberState] = useState("")

  // Charger les données utilisateur au démarrage
  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const [name, phone] = await Promise.all([
        AsyncStorage.getItem(USER_NAME_KEY),
        AsyncStorage.getItem(USER_PHONE_KEY),
      ])

      if (name) setUserNameState(name)
      if (phone) setPhoneNumberState(phone)
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const setUserName = async (name: string) => {
    try {
      await AsyncStorage.setItem(USER_NAME_KEY, name)
      setUserNameState(name)
    } catch (error) {
      console.error('Error saving user name:', error)
    }
  }

  const setPhoneNumber = async (phone: string) => {
    try {
      await AsyncStorage.setItem(USER_PHONE_KEY, phone)
      setPhoneNumberState(phone)
    } catch (error) {
      console.error('Error saving phone number:', error)
    }
  }

  const logout = async () => {
    try {
      // Supprimer les données d'authentification
      await AsyncStorage.multiRemove([
        '@finpay:auth_state',
        '@finpay:onboarding_completed',
        USER_NAME_KEY,
        USER_PHONE_KEY,
      ])

      // Réinitialiser l'état local
      setUserNameState("")
      setPhoneNumberState("")

      // Recharger l'app pour revenir à l'écran de connexion
      if (__DEV__) {
        const { DevSettings } = require('react-native')
        DevSettings.reload()
      }
    } catch (error) {
      console.error('Error during logout:', error)
    }
  }

  return (
    <UserContext.Provider
      value={{
        userName,
        phoneNumber,
        setUserName,
        setPhoneNumber,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}




