"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Keyboard } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useData, Transaction } from "../../contexts/DataContext"

export default function CategorizationScreen() {
  const navigation = useNavigation()
  const { transactions, setTransactions, updateBudgetCategory, budgetCategories } = useData()
  
  // Initialiser avec des transactions si vide
  useEffect(() => {
    if (transactions.length === 0) {
      const defaultTransactions: Transaction[] = [
        {
          id: "1",
          amount: -28000,
          description: "Paiement Moov Money",
          category: null,
          date: "Aujourd'hui",
          timestamp: Date.now(),
        },
        {
          id: "2",
          amount: -2000,
          description: "Achat marché",
          category: null,
          date: "Hier",
          timestamp: Date.now() - 86400000,
        },
        {
          id: "3",
          amount: -5000,
          description: "Transport",
          category: null,
          date: "Il y a 2 jours",
          timestamp: Date.now() - 172800000,
        },
        {
          id: "4",
          amount: -15000,
          description: "Restaurant",
          category: null,
          date: "Il y a 3 jours",
          timestamp: Date.now() - 259200000,
        },
      ]
      setTransactions(defaultTransactions)
    }
  }, [])

  const categories = [
    { id: "alimentation", name: "Alimentation", emoji: "🍔", color: "#FF6B35" },
    { id: "transport", name: "Transport", emoji: "🚗", color: "#1E1E2D" },
    { id: "shopping", name: "Shopping", emoji: "🛍️", color: "#FF6B35" },
    { id: "sante", name: "Santé", emoji: "🏥", color: "#1E1E2D" },
    { id: "divertissement", name: "Divertissement", emoji: "🎮", color: "#FF6B35" },
    { id: "factures", name: "Factures", emoji: "📄", color: "#1E1E2D" },
    { id: "autre", name: "Autre", emoji: "📦", color: "#6E6E73" },
  ]

  const categoriserTransaction = (transactionId: string, categoryId: string) => {
    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === transactionId
          ? { ...transaction, category: categoryId }
          : transaction
      )
    )
  }

  const transactionsNonCategorisees = transactions.filter((t) => !t.category)
  const transactionsCategorisees = transactions.filter((t) => t.category)

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color="#1E1E2D" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Catégorisation</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={24} color="#FF6B35" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Catégorisez vos dépenses</Text>
              <Text style={styles.infoText}>
                Organisez vos transactions pour mieux suivre vos dépenses et respecter votre budget.
              </Text>
            </View>
          </View>

          {/* Categories Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Catégories disponibles</Text>
            <View style={styles.categoriesGrid}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryCard}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                    <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                  </View>
                  <Text style={styles.categoryName} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.8}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Transactions à catégoriser */}
          {transactionsNonCategorisees.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                À catégoriser ({transactionsNonCategorisees.length})
              </Text>
              {transactionsNonCategorisees.map((transaction) => (
                <View key={transaction.id} style={styles.transactionCard}>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.transactionDate}>{transaction.date}</Text>
                  </View>
                  <Text style={styles.transactionAmount}>
                    {Math.abs(transaction.amount).toLocaleString()} FCFA
                  </Text>
                  <View style={styles.categorySelector}>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryButton,
                          transaction.category === category.id && styles.categoryButtonSelected,
                        ]}
                        onPress={() => categoriserTransaction(transaction.id, category.id)}
                      >
                        <Text style={styles.categoryButtonEmoji}>{category.emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Transactions catégorisées */}
          {transactionsCategorisees.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle} numberOfLines={1}>
                Catégorisées ({transactionsCategorisees.length})
              </Text>
              {transactionsCategorisees.map((transaction) => {
                const category = categories.find((c) => c.id === transaction.category)
                return (
                  <View key={transaction.id} style={styles.transactionCard}>
                    <View style={styles.transactionLeft}>
                      <View
                        style={[
                          styles.transactionIcon,
                          { backgroundColor: category?.color || "#6E6E73" },
                        ]}
                      >
                        <Text style={styles.transactionEmoji}>{category?.emoji || "📦"}</Text>
                      </View>
                      <View style={styles.transactionInfo}>
                        <Text style={styles.transactionDescription}>
                          {transaction.description}
                        </Text>
                        <View style={styles.transactionMeta}>
                          <Text style={styles.transactionCategory}>
                            {category?.name || "Autre"}
                          </Text>
                          <Text style={styles.transactionDate}> • {transaction.date}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.transactionAmount}>
                      {Math.abs(transaction.amount).toLocaleString()} FCFA
                    </Text>
                  </View>
                )
              })}
            </View>
          )}

          {transactionsNonCategorisees.length === 0 && transactionsCategorisees.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={64} color="#FF6B35" />
              <Text style={styles.emptyStateText}>Toutes les transactions sont catégorisées !</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#FFF4E6",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: "#6E6E73",
    lineHeight: 18,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryCard: {
    width: "30%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1E1E2D",
    textAlign: "center",
    minHeight: 16,
  },
  transactionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  transactionMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  transactionCategory: {
    fontSize: 13,
    color: "#6E6E73",
    fontWeight: "500",
  },
  transactionDate: {
    fontSize: 13,
    color: "#6E6E73",
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1E2D",
    alignSelf: "flex-end",
  },
  categorySelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  categoryButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#E5E5EA",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  categoryButtonSelected: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  categoryButtonEmoji: {
    fontSize: 18,
  },
  transactionEmoji: {
    fontSize: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#6E6E73",
    marginTop: 16,
    textAlign: "center",
  },
})

