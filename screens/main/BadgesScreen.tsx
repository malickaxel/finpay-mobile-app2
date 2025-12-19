"use client"

import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useData } from "../../contexts/DataContext"

export default function BadgesScreen() {
  const { badges, challenges } = useData()
  
  const activeChallenges = challenges.filter((c) => c.isActive)

  const challengesList = activeChallenges.map((challenge) => ({
    id: challenge.id,
    name: challenge.name,
    progress: challenge.currentDay,
    total: challenge.duration,
    reward: challenge.reward,
  }))

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Badges & Défis</Text>
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={16} color="#FFD93D" />
            <Text style={styles.pointsText}>250 pts</Text>
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vos Badges</Text>
          <View style={styles.badgesGrid}>
            {badges.map((badge) => (
              <View key={badge.id} style={[styles.badgeCard, !badge.earned && styles.badgeCardLocked]}>
                <View style={[styles.badgeIcon, { backgroundColor: badge.earned ? badge.color : "#E5E5EA" }]}>
                  <Ionicons name={badge.icon as any} size={32} color={badge.earned ? "#FFFFFF" : "#8E8E93"} />
                </View>
                <Text style={styles.badgeName} numberOfLines={2} ellipsizeMode="tail">
                  {badge.name}
                </Text>
                <Text style={styles.badgeDescription} numberOfLines={3} ellipsizeMode="tail">
                  {badge.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Challenges Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Défis en cours</Text>
          {challengesList.map((challenge) => (
            <View key={challenge.id} style={styles.challengeCard}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeName} numberOfLines={2} ellipsizeMode="tail">
                  {challenge.name}
                </Text>
                <Text style={styles.challengeReward} numberOfLines={1} ellipsizeMode="tail">
                  {challenge.reward}
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${(challenge.progress / challenge.total) * 100}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {challenge.progress} / {challenge.total} jours
              </Text>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  badgeCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  badgeCardLocked: {
    opacity: 0.6,
  },
  badgeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  badgeName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E2D",
    textAlign: "center",
    marginBottom: 6,
  },
  badgeDescription: {
    fontSize: 11,
    color: "#6E6E73",
    textAlign: "center",
    lineHeight: 14,
  },
  challengeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  challengeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  challengeName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    flex: 1,
    flexWrap: "wrap",
  },
  challengeReward: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FF6B35",
    flexShrink: 1,
    textAlign: "right",
    marginLeft: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#E5E5EA",
    borderRadius: 4,
    marginBottom: 8,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FF6B35",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: "#6E6E73",
  },
})
