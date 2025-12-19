"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useData, Challenge } from "../../contexts/DataContext"

export default function ChallengesScreen() {
  const navigation = useNavigation()
  const { challenges, setChallenges, updateChallenge, addNotification, earnBadge, addTransaction, setBalance, balance } = useData()
  
  useEffect(() => {
    if (challenges.length === 0) {
      const defaultChallenges: Challenge[] = [
        {
          id: "1",
          name: "Défi 30 jours d'épargne",
          description: "Épargnez chaque jour pendant 30 jours consécutifs",
          duration: 30,
          targetAmount: 150000,
          currentDay: 0,
          currentAmount: 0,
          isActive: false,
          reward: "5.000 FCFA + Badge spécial",
        },
        {
          id: "2",
          name: "Défi Épargne Hebdomadaire",
          description: "Épargnez 4 semaines consécutives",
          duration: 28,
          targetAmount: 100000,
          currentDay: 0,
          currentAmount: 0,
          isActive: false,
          reward: "Badge Épargnant",
        },
        {
          id: "3",
          name: "Défi Épargne Mensuelle",
          description: "Épargnez un montant fixe chaque mois pendant 3 mois",
          duration: 90,
          targetAmount: 300000,
          currentDay: 0,
          currentAmount: 0,
          isActive: false,
          reward: "10.000 FCFA + Badge Maître Épargnant",
        },
      ]
      setChallenges(defaultChallenges)
    }
  }, [])

  const demarrerDefi = (challengeId: string) => {
    updateChallenge(challengeId, { isActive: true, currentDay: 1, startDate: new Date().toISOString() })
    addNotification({
      title: "Défi démarré !",
      message: "Votre défi a été lancé. Bonne chance !",
      type: "challenge",
    })
    Alert.alert("Défi démarré !", "Votre défi a été lancé. Bonne chance !")
  }

  const ajouterEpargne = (challengeId: string, montant: number) => {
    const challenge = challenges.find((c) => c.id === challengeId)
    if (!challenge || !challenge.isActive) return

    if (montant > balance) {
      Alert.alert("Solde insuffisant", "Vous n'avez pas assez de fonds.")
      return
    }

    const newAmount = challenge.currentAmount + montant
    const newDay = challenge.currentDay + 1
    const isComplete = newDay > challenge.duration || newAmount >= challenge.targetAmount

    // Créer une transaction d'épargne
    addTransaction({
      id: Date.now().toString(),
      amount: -montant,
      description: `Épargne - ${challenge.name}`,
      category: "epargne",
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
    })

    // Mettre à jour le solde
    setBalance(balance - montant)

    if (isComplete) {
      updateChallenge(challengeId, {
        currentAmount: newAmount,
        currentDay: newDay,
        isActive: false,
      })
      
      // Gagner des badges
      if (challengeId === "1") {
        earnBadge("1") // Premier Pas
      }
      if (challengeId === "2") {
        earnBadge("2") // Épargnant
      }
      
      addNotification({
        title: "Félicitations ! 🎉",
        message: `Vous avez complété le défi "${challenge.name}" ! Récompense : ${challenge.reward}`,
        type: "challenge",
      })
      
      Alert.alert(
        "Félicitations ! 🎉",
        `Vous avez complété le défi "${challenge.name}" ! Récompense : ${challenge.reward}`
      )
    } else {
      updateChallenge(challengeId, {
        currentAmount: newAmount,
        currentDay: newDay,
      })
    }
  }

  const completerDefi = (challengeId: string) => {
    const challenge = challenges.find((c) => c.id === challengeId)
    if (challenge && challenge.isActive) {
      updateChallenge(challengeId, { isActive: false })
      addNotification({
        title: "Défi complété !",
        message: `Félicitations ! Vous avez gagné : ${challenge.reward}`,
        type: "challenge",
      })
      Alert.alert(
        "Défi complété !",
        `Félicitations ! Vous avez gagné : ${challenge.reward}`
      )
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#1E1E2D" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Défis d'épargne</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="trophy" size={24} color="#FFD93D" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Relevez les défis !</Text>
            <Text style={styles.infoText}>
              Complétez les défis pour gagner des récompenses et des badges exclusifs.
            </Text>
          </View>
        </View>

        {/* Challenges List */}
        <View style={styles.challengesContainer}>
          {challenges.map((challenge) => (
            <View key={challenge.id} style={styles.challengeCard}>
              <View style={styles.challengeHeader}>
                <View style={styles.challengeIcon}>
                  <Ionicons name="flame" size={24} color="#FF6B35" />
                </View>
                <View style={styles.challengeInfo}>
                  <Text style={styles.challengeName}>{challenge.name}</Text>
                  <Text style={styles.challengeDescription}>{challenge.description}</Text>
                </View>
              </View>

              {challenge.isActive ? (
                <>
                  <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>Progression</Text>
                      <Text style={styles.progressText}>
                        Jour {challenge.currentDay} / {challenge.duration}
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min(
                              (challenge.currentDay / challenge.duration) * 100,
                              100
                            )}%`,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.amountProgress}>
                      <Text style={styles.amountLabel}>Montant épargné</Text>
                      <Text style={styles.amountValue}>
                        {challenge.currentAmount.toLocaleString()} / {challenge.targetAmount.toLocaleString()} FCFA
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min(
                              (challenge.currentAmount / challenge.targetAmount) * 100,
                              100
                            )}%`,
                            backgroundColor: "#FF6B35",
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={() => {
                        Alert.prompt(
                          "Ajouter une épargne",
                          "Montant à ajouter (FCFA) :",
                          [
                            { text: "Annuler", style: "cancel" },
                            {
                              text: "Ajouter",
                              onPress: (text) => {
                                const montant = parseFloat(text || "0")
                                if (montant > 0) {
                                  ajouterEpargne(challenge.id, montant)
                                }
                              },
                            },
                          ],
                          "plain-text",
                          "",
                          "numeric"
                        )
                      }}
                    >
                      <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                      <Text style={styles.addButtonText}>Ajouter épargne</Text>
                    </TouchableOpacity>
                    {(challenge.currentDay >= challenge.duration ||
                      challenge.currentAmount >= challenge.targetAmount) && (
                      <TouchableOpacity
                        style={styles.completeButton}
                        onPress={() => completerDefi(challenge.id)}
                      >
                        <Text style={styles.completeButtonText}>Compléter</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.challengeDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="calendar-outline" size={16} color="#6E6E73" />
                      <Text style={styles.detailText}>{challenge.duration} jours</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="cash-outline" size={16} color="#6E6E73" />
                      <Text style={styles.detailText}>
                        {challenge.targetAmount.toLocaleString()} FCFA
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="gift-outline" size={16} color="#FF6B35" />
                      <Text style={styles.rewardText}>{challenge.reward}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.startButton}
                    onPress={() => demarrerDefi(challenge.id)}
                  >
                    <Text style={styles.startButtonText}>Démarrer le défi</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ))}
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
  challengesContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  challengeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  challengeHeader: {
    flexDirection: "row",
    marginBottom: 16,
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  challengeDescription: {
    fontSize: 14,
    color: "#6E6E73",
    lineHeight: 20,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: "#6E6E73",
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#E5E5EA",
    borderRadius: 4,
    marginBottom: 12,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FF6B35",
    borderRadius: 4,
  },
  amountProgress: {
    marginBottom: 8,
  },
  amountLabel: {
    fontSize: 13,
    color: "#6E6E73",
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  addButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#1E1E2D",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  completeButton: {
    flex: 1,
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  challengeDetails: {
    marginBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#6E6E73",
  },
  rewardText: {
    fontSize: 14,
    color: "#FF6B35",
    fontWeight: "600",
  },
  startButton: {
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
})

