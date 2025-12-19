"use client"

import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, Dimensions } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { PieChart, LineChart } from "react-native-chart-kit"
import { useData } from "../../contexts/DataContext"

const { width } = Dimensions.get("window")

export default function BudgetScreen() {
  const { budgetCategories, transactions, updateBudgetCategory } = useData()
  
  // Calculer les dépenses par catégorie en utilisant les données réelles
  const categorySpending = budgetCategories.map((category) => {
    // Calculer les dépenses depuis les transactions catégorisées
    const spentFromTransactions = transactions
      .filter((t) => t.category === category.id && t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    
    // Utiliser le montant dépensé du budget ou celui calculé
    const spent = category.spent > 0 ? category.spent : spentFromTransactions
    
    return { ...category, spent }
  })
  
  // Calculer les données du graphique basées sur les dépenses réelles
  const monthlyData = categorySpending.map((cat) => 
    cat.limit > 0 ? Math.round((cat.spent / cat.limit) * 100) : 0
  )
  const chartData = {
    labels: budgetCategories.slice(0, 4).map((cat) => cat.name.substring(0, 3)),
    datasets: [
      {
        data: monthlyData.length > 0 ? monthlyData : [0, 0, 0, 0],
        color: (opacity = 1) => `rgba(30, 30, 45, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  }

  const totalBudget = budgetCategories.reduce((sum, cat) => sum + cat.limit, 0)
  const totalSpent = categorySpending.reduce((sum, cat) => sum + cat.spent, 0)
  const budgetPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
  const remainingBudget = totalBudget - totalSpent

  // Données pour le graphique en camembert
  const pieData = categorySpending
    .filter((cat) => cat.spent > 0)
    .map((cat, index) => ({
      name: cat.name,
      amount: cat.spent,
      color: cat.color,
      legendFontColor: "#1E1E2D",
      legendFontSize: 12,
    }))

  // Conseils basés sur le budget
  const getBudgetAdvice = () => {
    if (budgetPercentage >= 100) {
      return {
        type: "warning",
        icon: "warning",
        title: "Budget dépassé",
        message: "Vous avez dépassé votre budget total. Essayez de réduire vos dépenses dans les catégories les plus importantes.",
      }
    } else if (budgetPercentage >= 80) {
      return {
        type: "warning",
        icon: "alert-circle",
        title: "Attention",
        message: "Vous approchez de votre limite de budget. Surveillez vos dépenses pour les prochains jours.",
      }
    } else if (budgetPercentage >= 50) {
      return {
        type: "info",
        icon: "information-circle",
        title: "Bon suivi",
        message: "Vous gérez bien votre budget. Continuez à suivre vos dépenses pour rester dans les limites.",
      }
    } else {
      return {
        type: "success",
        icon: "checkmark-circle",
        title: "Excellent",
        message: "Vous êtes en dessous de 50% de votre budget. Vous pouvez continuer à dépenser normalement.",
      }
    }
  }

  const advice = getBudgetAdvice()

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Ionicons name="chevron-back" size={24} color="#1E1E2D" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Budget Mensuel</Text>
          <TouchableOpacity>
            <Ionicons name="ellipsis-vertical" size={24} color="#1E1E2D" />
          </TouchableOpacity>
        </View>

        {/* Chart Card */}
        <View style={styles.chartCard}>
          <Text style={styles.chartLabel}>Répartition des dépenses</Text>
          
          {pieData.length > 0 ? (
            <PieChart
              data={pieData}
              width={width - 80}
              height={220}
              chartConfig={{
                color: (opacity = 1) => `rgba(30, 30, 45, ${opacity})`,
              }}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          ) : (
            <View style={styles.emptyChart}>
              <Ionicons name="pie-chart-outline" size={48} color="#E5E5EA" />
              <Text style={styles.emptyChartText}>Aucune dépense catégorisée</Text>
            </View>
          )}

          {/* Budget Summary */}
          <View style={styles.budgetSummary}>
            <View>
              <Text style={styles.budgetLabel}>Budget Total</Text>
              <Text style={styles.budgetAmount}>{totalBudget.toLocaleString()} FCFA</Text>
            </View>
            <View style={styles.budgetSummaryRight}>
              <Text style={styles.budgetLabel}>Dépensé</Text>
              <Text style={[styles.budgetAmount, totalSpent > totalBudget && styles.overBudget]}>
                {totalSpent.toLocaleString()} FCFA
              </Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarFull}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(budgetPercentage, 100)}%`,
                    backgroundColor: budgetPercentage >= 100 ? "#FF6B35" : budgetPercentage >= 80 ? "#FFD93D" : "#1E1E2D",
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {budgetPercentage.toFixed(1)}% utilisé • {remainingBudget >= 0 ? remainingBudget.toLocaleString() : 0} FCFA restants
            </Text>
          </View>
        </View>

        {/* Advice Card */}
        <View style={[styles.adviceCard, { backgroundColor: advice.type === "warning" ? "#FFF4E6" : advice.type === "success" ? "#E8F0FF" : "#F0F4FF" }]}>
          <View style={styles.adviceHeader}>
            <Ionicons
              name={advice.icon as any}
              size={24}
              color={advice.type === "warning" ? "#FF6B35" : advice.type === "success" ? "#1E1E2D" : "#1E1E2D"}
            />
            <View style={styles.adviceContent}>
              <Text style={styles.adviceTitle}>{advice.title}</Text>
              <Text style={styles.adviceMessage}>{advice.message}</Text>
            </View>
          </View>
        </View>

        {/* Budget List */}
        <View style={styles.budgetList}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Votre Budget</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllLink}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {categorySpending.map((item) => {
            const percentage = (item.spent / item.limit) * 100
            const isOverBudget = item.spent > item.limit
            return (
              <View key={item.id} style={styles.budgetItem}>
                <View style={styles.budgetItemLeft}>
                  <View style={[styles.itemIcon, { backgroundColor: item.color }]}>
                    <Ionicons name={item.icon as any} size={20} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={[styles.itemCategory, isOverBudget && styles.overBudget]}>
                      {item.spent.toLocaleString()} / {item.limit.toLocaleString()} FCFA
                      {isOverBudget && " (Dépassé)"}
                    </Text>
                  </View>
                </View>
                <View style={styles.budgetProgress}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: isOverBudget ? "#FF6B35" : "#1E1E2D",
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.itemAmount, isOverBudget && styles.overBudget]}>
                    -{item.spent.toLocaleString()} Frs
                  </Text>
                </View>
              </View>
            )
          })}
        </View>
      </ScrollView>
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
    fontSize: 18,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  chartCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  chartLabel: {
    fontSize: 12,
    color: "#6E6E73",
    marginBottom: 8,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  budgetSummary: {
    backgroundColor: "#1E1E2D",
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  budgetSummaryRight: {
    alignItems: "flex-end",
  },
  budgetLabel: {
    fontSize: 14,
    color: "#FFFFFF",
  },
  budgetAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  budgetList: {
    paddingHorizontal: 24,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  viewAllLink: {
    fontSize: 14,
    color: "#FF6B35",
    fontWeight: "600",
  },
  budgetItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  budgetItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: 13,
    color: "#6E6E73",
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  budgetProgress: {
    alignItems: "flex-end",
    gap: 4,
  },
  progressBar: {
    width: 100,
    height: 4,
    backgroundColor: "#E5E5EA",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  overBudget: {
    color: "#FF6B35",
  },
  progressContainer: {
    marginTop: 16,
  },
  progressBarFull: {
    height: 8,
    backgroundColor: "#E5E5EA",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#6E6E73",
    textAlign: "center",
  },
  emptyChart: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChartText: {
    marginTop: 12,
    fontSize: 14,
    color: "#8E8E93",
  },
  adviceCard: {
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  adviceHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  adviceContent: {
    flex: 1,
  },
  adviceTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  adviceMessage: {
    fontSize: 14,
    color: "#6E6E73",
    lineHeight: 20,
  },
})
