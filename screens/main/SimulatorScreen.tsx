"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Keyboard, Dimensions } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"

const { width } = Dimensions.get("window")

export default function SimulatorScreen() {
  const navigation = useNavigation()
  const [selectedType, setSelectedType] = useState<"epargne" | "investissement">("epargne")
  const [montant, setMontant] = useState("")
  const [taux, setTaux] = useState("")
  const [duree, setDuree] = useState("")
  const [resultat, setResultat] = useState<{
    capitalFinal: number
    interets: number
    progression: Array<{ annee: number; capital: number; interets: number }>
  } | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const typesSimulation = [
    {
      id: "epargne",
      name: "Compte d'épargne",
      description: "Simulez un compte d'épargne classique",
      icon: "wallet-outline",
      color: "#1E1E2D",
      bgColor: "#E8F0FF",
    },
    {
      id: "investissement",
      name: "Investissement",
      description: "Simulez un investissement à long terme",
      icon: "trending-up-outline",
      color: "#FF6B35",
      bgColor: "#FFF4E6",
    },
  ]

  const calculerSimulation = () => {
    Keyboard.dismiss()
    const montantNum = parseFloat(montant.replace(/\s/g, "").replace(/Frs|FCFA|F/g, ""))
    const tauxNum = parseFloat(taux)
    const dureeNum = parseFloat(duree)

    if (montantNum && tauxNum && dureeNum) {
      setIsCalculating(true)
      
      // Animation de calcul
      setTimeout(() => {
        const tauxDecimal = tauxNum / 100
        const progression: Array<{ annee: number; capital: number; interets: number }> = []
        
        let capitalActuel = montantNum
        for (let annee = 1; annee <= dureeNum; annee++) {
          capitalActuel = capitalActuel * (1 + tauxDecimal)
          const interetsAnnee = capitalActuel - montantNum
          progression.push({
            annee,
            capital: Math.round(capitalActuel),
            interets: Math.round(interetsAnnee),
          })
        }

        const capitalFinal = montantNum * Math.pow(1 + tauxDecimal, dureeNum)
        const interets = capitalFinal - montantNum

        setResultat({
          capitalFinal: Math.round(capitalFinal),
          interets: Math.round(interets),
          progression,
        })
        setIsCalculating(false)
      }, 500)
    }
  }

  // Calcul en temps réel
  useEffect(() => {
    const montantNum = parseFloat(montant.replace(/\s/g, "").replace(/Frs|FCFA|F/g, ""))
    const tauxNum = parseFloat(taux)
    const dureeNum = parseFloat(duree)

    if (montantNum && tauxNum && dureeNum && montantNum > 0 && tauxNum > 0 && dureeNum > 0) {
      const tauxDecimal = tauxNum / 100
      const capitalFinal = montantNum * Math.pow(1 + tauxDecimal, dureeNum)
      const interets = capitalFinal - montantNum
      
      const progression: Array<{ annee: number; capital: number; interets: number }> = []
      let capitalActuel = montantNum
      for (let annee = 1; annee <= dureeNum; annee++) {
        capitalActuel = capitalActuel * (1 + tauxDecimal)
        const interetsAnnee = capitalActuel - montantNum
        progression.push({
          annee,
          capital: Math.round(capitalActuel),
          interets: Math.round(interetsAnnee),
        })
      }

      setResultat({
        capitalFinal: Math.round(capitalFinal),
        interets: Math.round(interets),
        progression,
      })
    } else {
      setResultat(null)
    }
  }, [montant, taux, duree])

  const getMaxCapital = () => {
    if (!resultat) return 0
    return Math.max(...resultat.progression.map((p) => p.capital))
  }

  const renderProgressBar = (value: number, max: number, color: string) => {
    const percentage = (value / max) * 100
    return (
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
    )
  }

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
            <Text style={styles.headerTitle}>Simulateur Financier</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Dashboard Stats - Affichage en temps réel */}
          {resultat && !isCalculating && (
            <View style={styles.dashboardStats}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: "#E8F0FF" }]}>
                  <Ionicons name="wallet" size={24} color="#1E1E2D" />
                </View>
                <Text style={styles.statLabel}>Capital Final</Text>
                <Text style={[styles.statValue, { color: "#1E1E2D" }]}>
                  {resultat.capitalFinal.toLocaleString()} FCFA
                </Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: "#FFF4E6" }]}>
                  <Ionicons name="trending-up" size={24} color="#FF6B35" />
                </View>
                <Text style={styles.statLabel}>Intérêts</Text>
                <Text style={[styles.statValue, { color: "#FF6B35" }]}>
                  +{resultat.interets.toLocaleString()} FCFA
                </Text>
              </View>
            </View>
          )}
          
          {isCalculating && (
            <View style={styles.calculatingContainer}>
              <Ionicons name="hourglass-outline" size={32} color="#FF6B35" />
              <Text style={styles.calculatingText}>Calcul en cours...</Text>
            </View>
          )}

          {/* Type Selection */}
          <View style={styles.typeContainer}>
            {typesSimulation.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeCard,
                  selectedType === type.id && styles.typeCardSelected,
                  selectedType === type.id && { backgroundColor: type.bgColor },
                ]}
                onPress={() => {
                  setSelectedType(type.id as "epargne" | "investissement")
                  setResultat(null)
                }}
              >
                <View style={[styles.typeIcon, { backgroundColor: type.color }]}>
                  <Ionicons name={type.icon as any} size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.typeName}>{type.name}</Text>
                <Text style={styles.typeDescription}>{type.description}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <Ionicons
                name={selectedType === "epargne" ? "wallet" : "trending-up"}
                size={24}
                color={selectedType === "epargne" ? "#1E1E2D" : "#FF6B35"}
              />
              <Text style={styles.formTitle}>
                {selectedType === "epargne" ? "Simulation d'épargne" : "Simulation d'investissement"}
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Ionicons name="cash-outline" size={18} color="#6E6E73" />
                <Text style={styles.label}>Montant initial (FCFA)</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: 50000"
                value={montant}
                onChangeText={setMontant}
                keyboardType="numeric"
                returnKeyType="done"
                placeholderTextColor="#8E8E93"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Ionicons name="percent-outline" size={18} color="#6E6E73" />
                <Text style={styles.label}>Taux d'intérêt annuel (%)</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: 4"
                value={taux}
                onChangeText={setTaux}
                keyboardType="numeric"
                returnKeyType="done"
                placeholderTextColor="#8E8E93"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Ionicons name="calendar-outline" size={18} color="#6E6E73" />
                <Text style={styles.label}>Durée (années)</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: 5"
                value={duree}
                onChangeText={setDuree}
                keyboardType="numeric"
                returnKeyType="done"
                placeholderTextColor="#8E8E93"
              />
            </View>

            {!resultat && (
              <TouchableOpacity style={styles.calculateButton} onPress={calculerSimulation}>
                <Ionicons name="calculator" size={20} color="#FFFFFF" />
                <Text style={styles.calculateButtonText}>Calculer la simulation</Text>
              </TouchableOpacity>
            )}
            
            {resultat && (
              <View style={styles.realtimeIndicator}>
                <View style={styles.realtimeDot} />
                <Text style={styles.realtimeText}>Calcul en temps réel</Text>
              </View>
            )}
          </View>

          {/* Results Dashboard - Simplifié */}
          {resultat && !isCalculating && (
            <View style={styles.resultsDashboard}>
              {(() => {
                const montantInitial = parseFloat(montant.replace(/\s/g, "").replace(/Frs|FCFA|F/g, "")) || 0
                const rendement = montantInitial > 0 ? ((resultat.interets / montantInitial) * 100).toFixed(1) : "0.0"
                
                return (
                  <View style={styles.summaryCards}>
                    <View style={[styles.summaryCard, { backgroundColor: "#F5F5F7" }]}>
                      <Ionicons name="wallet-outline" size={20} color="#6E6E73" />
                      <Text style={styles.summaryLabel}>Capital initial</Text>
                      <Text style={styles.summaryValue}>
                        {montantInitial.toLocaleString()} FCFA
                      </Text>
                    </View>

                    <View style={[styles.summaryCard, { backgroundColor: "#E8F0FF" }]}>
                      <Ionicons name="trending-up-outline" size={20} color="#1E1E2D" />
                      <Text style={styles.summaryLabel}>Rendement</Text>
                      <Text style={[styles.summaryValue, { color: "#1E1E2D" }]}>
                        +{rendement}%
                      </Text>
                    </View>
                  </View>
                )
              })()}

              {/* Progression Timeline - Simplifié */}
              {resultat.progression.length > 0 && (
                <View style={styles.progressionCard}>
                  <View style={styles.progressionHeader}>
                    <Text style={styles.progressionTitle}>Évolution sur {duree} an(s)</Text>
                    <Text style={styles.progressionSubtitle}>Vue d'ensemble</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.progressionScroll}>
                    {resultat.progression.slice(0, 5).map((item, index) => (
                      <View key={index} style={styles.progressionItem}>
                        <Text style={styles.progressionYearText}>A{item.annee}</Text>
                        {renderProgressBar(item.capital, getMaxCapital(), selectedType === "epargne" ? "#1E1E2D" : "#FF6B35")}
                        <Text style={styles.progressionCapital}>{item.capital.toLocaleString()}</Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Final Result - Simplifié */}
              <View style={styles.finalResultCard}>
                <View style={styles.finalResultHeader}>
                  <Ionicons name="trophy" size={24} color="#FF6B35" />
                  <Text style={styles.finalResultTitle}>Résultat final</Text>
                </View>
                <Text style={styles.finalResultValue}>
                  {resultat.capitalFinal.toLocaleString()} FCFA
                </Text>
                <View style={styles.finalResultBreakdown}>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>Investissement</Text>
                    <Text style={styles.breakdownValue}>
                      {parseFloat(montant.replace(/\s/g, "").replace(/Frs|FCFA|F/g, "")) || 0} FCFA
                    </Text>
                  </View>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>Intérêts</Text>
                    <Text style={[styles.breakdownValue, { color: "#FF6B35" }]}>
                      +{resultat.interets.toLocaleString()} FCFA
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#FF6B35" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Note importante</Text>
              <Text style={styles.infoText}>
                Cette simulation est indicative et ne constitue pas un engagement. Les taux réels peuvent varier selon les conditions du marché et les performances passées ne préjugent pas des résultats futurs.
              </Text>
            </View>
          </View>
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
    paddingVertical: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  dashboardStats: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: "#6E6E73",
    marginBottom: 8,
    fontWeight: "500",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  typeContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 24,
    gap: 12,
  },
  typeCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  typeCardSelected: {
    borderColor: "#FF6B35",
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  typeName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
    textAlign: "center",
  },
  typeDescription: {
    fontSize: 12,
    color: "#6E6E73",
    textAlign: "center",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: "#6E6E73",
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#F5F5F7",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: "#1E1E2D",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  calculateButton: {
    backgroundColor: "#1E1E2D",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  calculateButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  resultsDashboard: {
    marginHorizontal: 24,
    marginBottom: 24,
  },
  dashboardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  dashboardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  summaryCards: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 11,
    color: "#6E6E73",
    marginTop: 8,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  calculatingContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    marginHorizontal: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginBottom: 24,
  },
  calculatingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6E6E73",
  },
  realtimeIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  realtimeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#1E1E2D",
  },
  realtimeText: {
    fontSize: 12,
    color: "#6E6E73",
    fontStyle: "italic",
  },
  progressionHeader: {
    marginBottom: 16,
  },
  progressionSubtitle: {
    fontSize: 12,
    color: "#6E6E73",
    marginTop: 4,
  },
  progressionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  progressionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  progressionScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  progressionItem: {
    width: 140,
    marginRight: 16,
    backgroundColor: "#F5F5F7",
    borderRadius: 12,
    padding: 16,
  },
  progressionYear: {
    marginBottom: 12,
  },
  progressionYearText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: "#E5E5EA",
    borderRadius: 4,
    marginBottom: 12,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  progressionCapital: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  progressionInterets: {
    fontSize: 12,
    color: "#1E1E2D",
    fontWeight: "600",
  },
  finalResultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 2,
    borderColor: "#FF6B35",
  },
  finalResultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  finalResultTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  finalResultValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FF6B35",
    marginBottom: 20,
  },
  finalResultBreakdown: {
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
    paddingTop: 16,
    gap: 12,
  },
  breakdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownLabel: {
    fontSize: 14,
    color: "#6E6E73",
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#FFF4E6",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    gap: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B6914",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#8B6914",
    lineHeight: 20,
  },
})
