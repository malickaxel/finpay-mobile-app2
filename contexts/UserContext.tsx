"use client"

import React, { createContext, useContext, useState, ReactNode } from "react"

interface UserContextType {
  userName: string
  phoneNumber: string
  setUserName: (name: string) => void
  setPhoneNumber: (phone: string) => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [userName, setUserName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")

  return (
    <UserContext.Provider
      value={{
        userName,
        phoneNumber,
        setUserName,
        setPhoneNumber,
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




