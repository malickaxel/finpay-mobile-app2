import { useState } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, Image, Modal, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useUser } from "../../contexts/UserContext"
import { useNavigation } from "@react-navigation/native"
import { useData } from "../../contexts/DataContext"

export default function HomeScreen() {
  const { userName, logout } = useUser()
  const navigation = useNavigation()
  const { balance, notifications } = useData()
  const [isBalanceVisible, setIsBalanceVisible] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  
  // Extraire le prénom pour la salutation
  const firstName = userName.split(" ")[0] || "Utilisateur"
  const unreadNotifications = notifications.filter((n) => !n.read).length
  
  // Salutation selon l'heure
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 12) {
      return "Bonjour"
    } else if (hour >= 12 && hour < 18) {
      return "Bon après-midi"
    } else if (hour >= 18 && hour < 22) {
      return "Bonsoir"
    } else {
      return "Bonne nuit"
    }
  }

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter?",
      [
        {
          text: "Annuler",
          style: "cancel",
          onPress: () => setShowUserMenu(false)
        },
        {
          text: "Déconnecter",
          style: "destructive",
          onPress: async () => {
            setShowUserMenu(false)
            await logout()
          }
        }
      ]
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileIcon}
            onPress={() => setShowUserMenu(true)}
          >
            <Text style={styles.profileInitial}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Notifications" as never)
            }}
          >
            <Ionicons name="notifications-outline" size={24} color="#1E1E2D" />
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* User Menu Modal */}
        <Modal
          visible={showUserMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowUserMenu(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowUserMenu(false)}
          >
            <View style={styles.userMenu}>
              <View style={styles.userMenuHeader}>
                <View style={styles.userMenuProfileIcon}>
                  <Text style={styles.userMenuProfileInitial}>
                    {firstName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.userMenuInfo}>
                  <Text style={styles.userMenuName}>{userName || "Utilisateur"}</Text>
                  <Text style={styles.userMenuGreeting}>{getGreeting()}</Text>
                </View>
              </View>

              <View style={styles.userMenuDivider} />

              <TouchableOpacity
                style={styles.userMenuItem}
                onPress={handleLogout}
              >
                <View style={styles.userMenuItemIcon}>
                  <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                </View>
                <Text style={styles.userMenuItemTextLogout}>Se déconnecter</Text>
                <Ionicons name="chevron-forward" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Greeting */}
        <Text style={styles.greeting}>{getGreeting()}, {firstName}</Text>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceCardGradient}>
            {/* Décoration de carte bancaire */}
            <View style={styles.cardDecoration1} />
            <View style={styles.cardDecoration2} />
            <View style={styles.cardDecoration3} />
            
            <View style={styles.balanceHeader}>
              <View>
                <Text style={styles.balanceLabel}>Suivi Moov Money</Text>
                <Text style={styles.balanceSubLabel}>Solde disponible</Text>
              </View>
              <Image
                source={require("../../assets/logocarte.png")}
                style={styles.logoIcon}
                resizeMode="contain"
              />
            </View>
            <TouchableOpacity
              style={styles.balanceAmountContainer}
              onPress={() => setIsBalanceVisible(!isBalanceVisible)}
              activeOpacity={0.7}
            >
              {isBalanceVisible ? (
                <Text style={styles.balanceAmount}>{balance.toLocaleString()} FCFA</Text>
              ) : (
                <View style={styles.balanceHidden}>
                  <View style={styles.balanceDot} />
                  <View style={styles.balanceDot} />
                  <View style={styles.balanceDot} />
                  <View style={styles.balanceDot} />
                  <View style={styles.balanceDot} />
                  <View style={styles.balanceDot} />
                </View>
              )}
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setIsBalanceVisible(!isBalanceVisible)}
              >
                <Ionicons
                  name={isBalanceVisible ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </TouchableOpacity>
            <View style={styles.balanceActions}>
              <TouchableOpacity 
                style={styles.categorizeButton}
                onPress={() => {
                  const parent = navigation.getParent()
                  parent?.navigate("Categorisation" as never)
                }}
              >
                <Ionicons name="pricetag-outline" size={16} color="#FFFFFF" />
                <Text style={styles.categorizeButtonText}>Catégoriser</Text>
              </TouchableOpacity>
              <View style={styles.balanceDivider} />
              <TouchableOpacity style={styles.finpayButton}>
                <Text style={styles.finpayLink}>Finpay</Text>
                <Ionicons name="arrow-forward" size={16} color="#FF6B35" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Simulateur" as never)
            }}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="calculator-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionLabel}>Simulateur</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Investir" as never)
            }}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="trending-up-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionLabel}>Investir</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Badges" as never)
            }}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="trophy-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionLabel}>Badges</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Budget" as never)
            }}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="pie-chart-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionLabel}>Budget</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transaction */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Récent</Text>
          <TouchableOpacity 
            style={styles.transactionCard}
            onPress={() => {
              const parent = navigation.getParent()
              parent?.navigate("Defis" as never)
            }}
          >
            <View style={styles.transactionIcon}>
              <Ionicons name="chatbubble" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.transactionDetails}>
              <Text style={styles.transactionTitle}>Défi</Text>
              <Text style={styles.transactionDate}>Défi 30 jours d'épargne</Text>
              <Text style={styles.transactionDescription}>Entrez pour un challenge et épargne plus récemment</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#6E6E73" />
          </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1E1E2D",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  notificationButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#FF6B35",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  balanceCard: {
    marginHorizontal: 24,
    borderRadius: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    overflow: "hidden",
  },
  balanceCardGradient: {
    backgroundColor: "#1E1E2D",
    padding: 24,
    borderRadius: 24,
    position: "relative",
    overflow: "hidden",
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "500",
    marginBottom: 4,
  },
  balanceSubLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.5)",
  },
  logoIcon: {
    width: 48,
    height: 48,
  },
  balanceAmountContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  balanceHidden: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  balanceDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  eyeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  categorizeButton: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  categorizeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  balanceDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  finpayButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  finpayLink: {
    color: "#FF6B35",
    fontSize: 14,
    fontWeight: "600",
  },
  cardDecoration1: {
    position: "absolute",
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 107, 53, 0.1)",
  },
  cardDecoration2: {
    position: "absolute",
    bottom: -30,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255, 107, 53, 0.08)",
  },
  cardDecoration3: {
    position: "absolute",
    top: 60,
    right: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 32,
    gap: 16,
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  actionLabel: {
    fontSize: 12,
    color: "#1E1E2D",
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FF6B35",
    alignItems: "center",
    justifyContent: "center",
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 13,
    color: "#6E6E73",
    marginBottom: 4,
  },
  transactionDescription: {
    fontSize: 12,
    color: "#8E8E93",
    lineHeight: 16,
    flexWrap: "wrap",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  userMenu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  userMenuHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  userMenuProfileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1E1E2D",
    justifyContent: "center",
    alignItems: "center",
  },
  userMenuProfileInitial: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userMenuInfo: {
    flex: 1,
  },
  userMenuName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E1E2D",
    marginBottom: 2,
  },
  userMenuGreeting: {
    fontSize: 13,
    color: "#6B7280",
  },
  userMenuDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 12,
  },
  userMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 12,
  },
  userMenuItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
  },
  userMenuItemTextLogout: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#EF4444",
  },
})
