"use client"

import { useState, useEffect, useRef } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity, Alert, Switch, TextInput, Modal, KeyboardAvoidingView, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation, useRoute } from "@react-navigation/native"
import { useData } from "../../contexts/DataContext"
import * as Location from "expo-location"
import { reverseGeocode } from "../../services/geocodingService"
import ShadowInvestCard from "../../components/ShadowInvestCard"

export default function InvestScreen() {
  const navigation = useNavigation() as any
  const route = useRoute() as any
  const {
    investments,
    addInvestment,
    shadowInvestSettings,
    setShadowInvestSettings,
    balance,
    setBalance,
    addNotification,
    earnBadge,
    shadowInvestEnabled,
    setShadowInvestEnabled,
    updateShadowInvestRule,
  } = useData()

  const [showShadowInvestModal, setShowShadowInvestModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [showInvestmentAdvice, setShowInvestmentAdvice] = useState(false)
  const [shadowAmount, setShadowAmount] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [selectedContext, setSelectedContext] = useState("")
  const [selectedInvestmentType, setSelectedInvestmentType] = useState<any>(null)
  const [currentLocation, setCurrentLocation] = useState<string>("")
  const [currentPlaceName, setCurrentPlaceName] = useState<string>("")
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [locationSubscription, setLocationSubscription] = useState<Location.LocationSubscription | null>(null)
  const [activeRuleId, setActiveRuleId] = useState<string | null>(null);
  const [showManualInvestModal, setShowManualInvestModal] = useState(false);
  const [manualAmount, setManualAmount] = useState("");
  const [selectedManualType, setSelectedManualType] = useState<any>(null);
  const lastDetectedLocationRef = useRef<string>("")
  const lastPlaceNameRef = useRef<string>("")
  const lastNotificationTimeRef = useRef<number>(0)

  // Handle params from notification click
  useEffect(() => {
    if (route.params?.autoShowShadowInvest && route.params?.trigger) {
      const trigger = route.params.trigger;
      setShadowAmount(trigger.suggestedAmount?.toString() || "");
      setSelectedLocation(trigger.context?.placeName || trigger.ruleType);
      setSelectedContext(trigger.ruleName);
      setActiveRuleId(trigger.ruleId);
      setShowShadowInvestModal(true);

      // Clear params to avoid modal reappearing on re-render if not intended
      navigation.setParams({ autoShowShadowInvest: false, trigger: undefined });
    } else if (route.params?.isAuto && route.params?.trigger) {
      const trigger = route.params.trigger;
      Alert.alert(
        "Investissement Automatisé",
        `Tout est en ordre ! Nous avons déjà investi ${trigger.suggestedAmount} FCFA pour vous suite à votre règle "${trigger.ruleName}". 🎉`
      );
      navigation.setParams({ isAuto: false, trigger: undefined });
    }
  }, [route.params?.autoShowShadowInvest]);

  const investmentOptions = [
    {
      id: "1",
      name: "Marchés Boursiers",
      description: "Investissez dans les actions et ETFs",
      icon: "trending-up",
      color: "#1E1E2D",
    },
    {
      id: "2",
      name: "Fonds Communs",
      description: "Diversifiez avec des FCP",
      icon: "pie-chart",
      color: "#1E1E2D",
    },
    {
      id: "3",
      name: "Crypto-actifs",
      description: "Bitcoin, Ethereum et plus",
      icon: "logo-bitcoin",
      color: "#FF6B35",
    },
  ]

  const totalPortfolio = investments
    .filter((inv) => inv.status === "completed")
    .reduce((sum, inv) => sum + inv.amount, 0)

  const shadowInvestCount = investments.filter((inv) => inv.shadowInvest).length

  useEffect(() => {
    // Vérifier si l'utilisateur a gagné le badge Shadow Investor
    if (shadowInvestCount >= 10) {
      earnBadge("5")
    }
  }, [shadowInvestCount])

  // Obtenir le nom réel du lieu à partir des coordonnées
  const getLocationInfo = async (latitude: number, longitude: number) => {
    try {
      const geocodingResult = await reverseGeocode(latitude, longitude)
      return {
        placeName: geocodingResult.placeName,
        locationType: geocodingResult.locationType,
        address: geocodingResult.address,
      }
    } catch (error) {
      console.error("Erreur géocodage:", error)
      return {
        placeName: "Lieu inconnu",
        locationType: "Autre",
        address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      }
    }
  }

  // Obtenir la localisation automatique
  const getCurrentLocation = async () => {
    setIsGettingLocation(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== "granted") {
        Alert.alert("Permission refusée", "L'accès à la localisation est nécessaire pour Shadow Invest.")
        setIsGettingLocation(false)
        return
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })
      const { latitude, longitude } = location.coords

      const locationInfo = await getLocationInfo(latitude, longitude)

      setCurrentLocation(locationInfo.locationType)
      setCurrentPlaceName(locationInfo.placeName)
      setSelectedLocation(locationInfo.locationType)
      setIsGettingLocation(false)
    } catch (error) {
      console.error("Erreur de localisation:", error)
      setIsGettingLocation(false)
    }
  }

  // DÉSACTIVÉ - Ancien système Shadow Invest V1
  // Remplacé par le nouveau système de règles (Shadow Invest V2)
  // Les notifications sont maintenant gérées par les règles définies par l'utilisateur
  const startLocationTracking = async () => {
    // Commenté pour éviter les popups répétés
    // Le nouveau système Shadow Invest V2 utilise des règles configurables
    // qui déclenchent des notifications uniquement quand les conditions sont remplies
    return

    /*
    if (!shadowInvestSettings.enabled) return

    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== "granted") {
        return
      }

      // Démarrer le suivi de localisation
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 30000, // Vérifier toutes les 30 secondes
          distanceInterval: 50, // Ou tous les 50 mètres
        },
        async (location) => {
          const { latitude, longitude } = location.coords
          const locationInfo = await getLocationInfo(latitude, longitude)
          const detectedLocation = locationInfo.locationType
          const placeName = locationInfo.placeName

          // Vérifier si c'est une zone appropriée pour Shadow Invest
          const isAppropriateLocation = shadowInvestSettings.locations.includes(detectedLocation)

          if (isAppropriateLocation && (detectedLocation !== lastDetectedLocationRef.current || placeName !== lastPlaceNameRef.current)) {
            lastDetectedLocationRef.current = detectedLocation
            lastPlaceNameRef.current = placeName

            // Envoyer une notification si on n'a pas déjà envoyé une notification récemment (éviter le spam)
            const now = Date.now()
            if (now - lastNotificationTimeRef.current > 300000) { // 5 minutes minimum entre notifications
              lastNotificationTimeRef.current = now

              // Vérifier si on peut investir aujourd'hui
              if (canInvestToday()) {
                // Ajouter une notification
                addNotification({
                  title: "💡 Opportunité Shadow Invest",
                  message: `Vous êtes à ${placeName} (${detectedLocation}). Voulez-vous investir un petit montant ?`,
                  type: "investment",
                  read: false,
                })

                // Afficher un pop-up (Alert)
                Alert.alert(
                  "💡 Opportunité Shadow Invest",
                  `Vous êtes à ${placeName}\nType: ${detectedLocation}\n\nVoulez-vous investir un petit montant maintenant ?`,
                  [
                    {
                      text: "Plus tard",
                      style: "cancel",
                    },
                    {
                      text: "Investir",
                      onPress: () => {
                        // Ouvrir le modal Shadow Invest
                        setShowShadowInvestModal(true)
                      },
                    },
                  ],
                  { cancelable: true }
                )

                // Rappel après 2 minutes si l'utilisateur n'a pas investi
                setTimeout(() => {
                  Alert.alert(
                    "⏰ Rappel Shadow Invest",
                    `N'oubliez pas ! Vous êtes toujours à ${placeName}.\n\nC'est le moment idéal pour investir un petit montant.`,
                    [
                      {
                        text: "Ignorer",
                        style: "cancel",
                      },
                      {
                        text: "Investir maintenant",
                        onPress: () => {
                          setShowShadowInvestModal(true)
                        },
                      },
                    ],
                    { cancelable: true }
                  )
                }, 120000) // 2 minutes
              }
            }
          }
        }
      )

      setLocationSubscription(subscription)
    } catch (error) {
      console.error("Erreur de suivi de localisation:", error)
    }
    */
  }

  // Arrêter le suivi de localisation
  const stopLocationTracking = () => {
    if (locationSubscription) {
      locationSubscription.remove()
      setLocationSubscription(null)
    }
  }

  // Démarrer/arrêter le suivi selon l'état de Shadow Invest
  useEffect(() => {
    if (shadowInvestSettings.enabled) {
      startLocationTracking()
    } else {
      stopLocationTracking()
    }

    return () => {
      stopLocationTracking()
    }
  }, [shadowInvestSettings.enabled])

  // Obtenir la localisation quand on ouvre le modal Shadow Invest
  useEffect(() => {
    if (showShadowInvestModal && shadowInvestSettings.enabled) {
      getCurrentLocation()
    }
  }, [showShadowInvestModal])

  const canInvestToday = () => {
    const today = new Date().toDateString()
    const lastInvestDate = shadowInvestSettings.lastInvestDate
    const todayInvested = shadowInvestSettings.todayInvested || 0

    if (lastInvestDate !== today) {
      return true // Nouveau jour
    }
    return todayInvested < shadowInvestSettings.maxAmountPerDay
  }

  const handleInvestmentOptionPress = (option: any) => {
    setSelectedInvestmentType(option)
    setShowInvestmentAdvice(true)
  }

  const getInvestmentAdvice = (type: string) => {
    switch (type) {
      case "Marchés Boursiers":
        return {
          title: "Marchés Boursiers",
          advice: `📈 Conseils pour investir en Bourse :

Avantages :
• Potentiel de rendement élevé (6-12% par an en moyenne)
• Liquidité : vous pouvez vendre rapidement
• Diversification possible avec les ETFs

Risques :
• Volatilité des prix
• Nécessite un suivi régulier
• Perte en capital possible

Recommandation Fyn :
Pour débuter, je recommande :
1. Commencer avec 10-20% de votre portefeuille
2. Investir dans des ETFs diversifiés
3. Adopter une stratégie long terme (5+ ans)
4. Réinvestir les dividendes

Montant suggéré : 50 000 - 200 000 FCFA pour commencer`,
          minAmount: 50000,
          riskLevel: "Moyen-Élevé",
        }
      case "Fonds Communs":
        return {
          title: "Fonds Communs de Placement (FCP)",
          advice: `💼 Conseils pour les FCP :

Avantages :
• Gestion professionnelle de votre argent
• Diversification automatique
• Risque modéré, rendement stable (4-7% par an)
• Idéal pour les débutants

Risques :
• Frais de gestion (1-2% par an)
• Moins de contrôle sur les investissements
• Performance dépendante du gestionnaire

Recommandation Fyn :
Les FCP sont parfaits si vous :
• Débutez en investissement
• Recherchez la simplicité
• Voulez une gestion passive
• Préférez un risque modéré

Montant suggéré : 100 000 - 500 000 FCFA`,
          minAmount: 100000,
          riskLevel: "Modéré",
        }
      case "Crypto-actifs":
        return {
          title: "Crypto-actifs",
          advice: `₿ Conseils pour les Crypto-actifs :

Avantages :
• Potentiel de rendement très élevé
• Marché accessible 24/7
• Diversification alternative

Risques :
• Volatilité extrême (peut perdre 50%+ rapidement)
• Régulation incertaine
• Nécessite une bonne compréhension technique
• Risque de perte totale

Recommandation Fyn :
⚠️ ATTENTION : Investissement à haut risque !

Je recommande :
1. N'investir que ce que vous pouvez perdre (max 5-10% du portefeuille)
2. Commencer petit (50 000 - 100 000 FCFA)
3. Diversifier (Bitcoin + Ethereum principalement)
4. Adopter une stratégie long terme (HODL)
5. Ne jamais investir sous l'émotion

Montant suggéré : 50 000 - 200 000 FCFA (maximum)`,
          minAmount: 50000,
          riskLevel: "Très Élevé",
        }
      default:
        return {
          title: "Investissement",
          advice: "Conseils généraux sur l'investissement...",
          minAmount: 50000,
          riskLevel: "Variable",
        }
    }
  }

  const handleInvestNow = () => {
    if (!selectedInvestmentType) return

    const advice = getInvestmentAdvice(selectedInvestmentType.name)
    const amount = advice.minAmount

    if (amount > balance) {
      Alert.alert("Solde insuffisant", `Vous avez besoin de ${amount.toLocaleString()} FCFA minimum pour investir dans ${selectedInvestmentType.name}.`)
      return
    }

    Alert.alert(
      "Confirmer l'investissement",
      `Voulez-vous investir ${amount.toLocaleString()} FCFA dans ${selectedInvestmentType.name} ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Investir",
          onPress: () => {
            const investment = {
              id: Date.now().toString(),
              type: selectedInvestmentType.name,
              amount,
              date: new Date().toISOString(),
              status: "completed" as const,
              shadowInvest: false,
            }

            addInvestment(investment)
            setBalance(balance - amount)
            addNotification({
              title: "Investissement effectué !",
              message: `Vous avez investi ${amount.toLocaleString()} FCFA dans ${selectedInvestmentType.name}.`,
              type: "investment",
              read: false,
            })

            if (investments.length === 0) {
              earnBadge("3") // Premier investissement
            }

            Alert.alert("Succès !", `Investissement de ${amount.toLocaleString()} FCFA effectué avec succès.`)
            setShowInvestmentAdvice(false)
            setSelectedInvestmentType(null)
          },
        },
      ]
    )
  }

  const handleShadowInvest = () => {
    if (!shadowInvestSettings.enabled) {
      Alert.alert("Shadow Invest désactivé", "Activez Shadow Invest dans les paramètres pour l'utiliser.")
      return
    }


    const amount = parseFloat(shadowAmount) || 0
    if (amount <= 0) {
      Alert.alert(
        "Montant invalide",
        "Le montant de l'investissement doit être supérieur à 0 FCFA."
      )
      return
    }

    if (amount > balance) {
      Alert.alert("Solde insuffisant", "Vous n'avez pas assez de fonds.")
      return
    }

    const today = new Date().toDateString()
    const newTodayInvested = (shadowInvestSettings.todayInvested || 0) + amount

    // Créer l'investissement
    const investment = {
      id: Date.now().toString(),
      type: "Shadow Invest",
      amount,
      date: new Date().toISOString(),
      status: "completed" as const,
      shadowInvest: true,
      location: selectedLocation || "Autre",
      context: selectedContext || "Manuel",
    }

    addInvestment(investment)
    setBalance(balance - amount)

    // Mettre à jour les paramètres
    setShadowInvestSettings({
      ...shadowInvestSettings,
      lastInvestDate: today,
      todayInvested: newTodayInvested,
    })

    // Notification
    addNotification({
      title: "Shadow Invest réussi !",
      message: `Vous avez investi ${amount} FCFA via Shadow Invest.`,
      type: "investment",
      read: false,
    })

    // Badge
    if (shadowInvestCount + 1 === 1) {
      earnBadge("3") // Premier investissement
    }

    // Mettre à jour la règle si elle existe (cooldown)
    if (activeRuleId) {
      updateShadowInvestRule(activeRuleId, {
        lastTriggered: new Date().toISOString()
      });
    }

    Alert.alert("Investissement effectué !", `Vous avez investi ${amount} FCFA via Shadow Invest.`)
    setShowShadowInvestModal(false)
    setShadowAmount("")
    setSelectedLocation("")
    setSelectedContext("")
    setActiveRuleId(null)
  }

  const handleManualInvest = () => {
    const amount = parseFloat(manualAmount)
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Montant invalide", "Veuillez entrer un montant valide.")
      return
    }

    if (amount > balance) {
      Alert.alert("Solde insuffisant", "Vous n'avez pas assez de fonds pour cet investissement.")
      return
    }

    if (!selectedManualType) {
      Alert.alert("Sélection requise", "Veuillez choisir un type d'investissement.")
      return
    }

    const investment = {
      id: Date.now().toString(),
      type: selectedManualType.name,
      amount,
      date: new Date().toISOString(),
      status: "completed" as const,
      shadowInvest: false,
    }

    addInvestment(investment)
    setBalance(balance - amount)
    addNotification({
      title: "Investissement direct effectué !",
      message: `Vous avez investi ${amount.toLocaleString()} FCFA dans ${selectedManualType.name}.`,
      type: "investment",
      read: false,
    })

    Alert.alert("Succès", "Votre investissement a été effectué avec succès.")
    setShowManualInvestModal(false)
    setManualAmount("")
    setSelectedManualType(null)
  }

  const toggleShadowInvest = (value: boolean) => {
    setShadowInvestSettings({ ...shadowInvestSettings, enabled: value })
    setShadowInvestEnabled(value)
    addNotification({
      title: value ? "Shadow Invest activé" : "Shadow Invest désactivé",
      message: value
        ? "Shadow Invest est maintenant actif. Vous pouvez investir automatiquement."
        : "Shadow Invest a été désactivé.",
      type: "info",
      read: false,
    })
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Fyn Invest</Text>
          <TouchableOpacity onPress={() => setShowSettingsModal(true)}>
            <Ionicons name="settings-outline" size={24} color="#1E1E2D" />
          </TouchableOpacity>
        </View>

        {/* Portfolio Dashboard */}
        <View style={styles.portfolioDashboard}>
          <View style={styles.portfolioHeader}>
            <View style={styles.portfolioHeaderLeft}>
              <View style={styles.portfolioIconContainer}>
                <Ionicons name="wallet" size={28} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.portfolioLabel}>Votre Portefeuille Total</Text>
                <Text style={styles.portfolioAmount}>{totalPortfolio.toLocaleString()} FCFA</Text>
              </View>
            </View>
          </View>

          <View style={styles.portfolioStats}>
            <View style={styles.portfolioStatCard}>
              <View style={[styles.portfolioStatIconContainer, { backgroundColor: "rgba(255, 255, 255, 0.15)" }]}>
                <Ionicons name="trending-up" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.portfolioStatValue}>{investments.length}</Text>
              <Text style={styles.portfolioStatLabel} numberOfLines={1} adjustsFontSizeToFit={true}>
                Investissements
              </Text>
            </View>
            <View style={styles.portfolioStatDivider} />
            <View style={styles.portfolioStatCard}>
              <View style={[styles.portfolioStatIconContainer, { backgroundColor: "rgba(255, 255, 255, 0.15)" }]}>
                <Ionicons name="flash" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.portfolioStatValue}>
                {investments.filter((inv) => inv.shadowInvest).length}
              </Text>
              <Text style={styles.portfolioStatLabel}>Shadow Invest</Text>
            </View>
            <View style={styles.portfolioStatDivider} />
            <View style={styles.portfolioStatCard}>
              <View style={[styles.portfolioStatIconContainer, { backgroundColor: "rgba(255, 255, 255, 0.15)" }]}>
                <Ionicons name="calendar" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.portfolioStatValue}>
                {investments.filter((inv) => {
                  const invDate = new Date(inv.date)
                  const today = new Date()
                  return invDate.toDateString() === today.toDateString()
                }).length}
              </Text>
              <Text style={styles.portfolioStatLabel}>Aujourd'hui</Text>
            </View>
          </View>
        </View>

        {/* Shadow Invest Quick Action - New Enhanced Card */}
        <ShadowInvestCard />

        {/* Manual Investment Quick Action */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.manualActionCard}
            onPress={() => {
              setSelectedManualType(investmentOptions[0]);
              setShowManualInvestModal(true);
            }}
          >
            <View style={styles.manualActionIconContainer}>
              <Ionicons name="add-circle" size={24} color="#FF6B35" />
            </View>
            <View style={styles.manualActionContent}>
              <Text style={styles.manualActionTitle}>Investissement Libre</Text>
              <Text style={styles.manualActionSubtitle}>Décidez vous-même quel montant investir maintenant</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Investment Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Où investir ?</Text>

          {investmentOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={styles.optionCard}
              onPress={() => handleInvestmentOptionPress(option)}
            >
              <View style={[styles.optionIcon, { backgroundColor: option.color }]}>
                <Ionicons name={option.icon as any} size={28} color="#FFFFFF" />
              </View>
              <View style={styles.optionDetails}>
                <Text style={styles.optionName}>{option.name}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6E6E73" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Investments */}
        {investments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Investissements récents</Text>
            {investments.slice(0, 5).map((investment) => (
              <View key={investment.id} style={styles.investmentCard}>
                <View style={styles.investmentLeft}>
                  <View
                    style={[
                      styles.investmentIcon,
                      { backgroundColor: investment.shadowInvest ? "#FF6B35" : "#1E1E2D" },
                    ]}
                  >
                    <Ionicons
                      name={investment.shadowInvest ? "flash" : "trending-up"}
                      size={20}
                      color="#FFFFFF"
                    />
                  </View>
                  <View>
                    <Text style={styles.investmentType}>
                      {investment.type}
                      {investment.shadowInvest && " (Shadow)"}
                    </Text>
                    <Text style={styles.investmentDate}>
                      {investment.location && `${investment.location} • `}
                      {new Date(investment.date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.investmentAmountContainer}>
                  <Text style={styles.investmentAmount}>{investment.amount.toLocaleString()}</Text>
                  <Text style={styles.investmentCurrency}>FCFA</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>


      {/* Shadow Invest Modal */}
      <Modal
        visible={showShadowInvestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowShadowInvestModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.shadowInvestTitleRow}>
                <Ionicons name="flash" size={24} color="#FF6B35" />
                <Text style={styles.modalTitle}>Shadow Invest</Text>
              </View>
              <TouchableOpacity onPress={() => setShowShadowInvestModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E2D" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Montant à investir pour cette opportunité</Text>
                <TextInput
                  style={styles.input}
                  value={shadowAmount}
                  onChangeText={setShadowAmount}
                  placeholder="Ex: 500"
                  keyboardType="numeric"
                  placeholderTextColor="#8E8E93"
                />
                <Text style={styles.inputHint}>Votre solde actuel : {balance.toLocaleString()} FCFA</Text>
              </View>


              <View style={styles.adviceContent}>
                <Text style={styles.adviceText}>
                  Shadow Invest a détecté une opportunité basée sur vos règles. Investir des petits montants régulièrement est la clé d'un patrimoine solide.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleShadowInvest}
              >
                <Text style={styles.modalButtonText}>Confirmer l'investissement</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryButton, { marginTop: 12, borderWidth: 0 }]}
                onPress={() => setShowShadowInvestModal(false)}
              >
                <Text style={[styles.secondaryButtonText, { color: "#8E8E93" }]}>Plus tard</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Investment Advice Modal */}
      <Modal
        visible={showInvestmentAdvice}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowInvestmentAdvice(false)
          setSelectedInvestmentType(null)
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedInvestmentType?.name || "Conseils d'investissement"}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowInvestmentAdvice(false)
                  setSelectedInvestmentType(null)
                }}
              >
                <Ionicons name="close" size={24} color="#1E1E2D" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedInvestmentType && (
                <>
                  <View style={styles.adviceCard}>
                    <View style={styles.adviceHeader}>
                      <View
                        style={[
                          styles.adviceIcon,
                          { backgroundColor: selectedInvestmentType.color },
                        ]}
                      >
                        <Ionicons
                          name={selectedInvestmentType.icon as any}
                          size={32}
                          color="#FFFFFF"
                        />
                      </View>
                      <View style={styles.adviceMeta}>
                        <Text style={styles.adviceTitle}>
                          {getInvestmentAdvice(selectedInvestmentType.name).title}
                        </Text>
                        <View style={styles.riskBadge}>
                          <Text style={styles.riskText}>
                            Risque : {getInvestmentAdvice(selectedInvestmentType.name).riskLevel}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.adviceContent}>
                    <Text style={styles.adviceText}>
                      {getInvestmentAdvice(selectedInvestmentType.name).advice}
                    </Text>
                  </View>

                  <View style={styles.investmentActions}>
                    <TouchableOpacity
                      style={styles.adviceButton}
                      onPress={handleInvestNow}
                    >
                      <Ionicons name="trending-up" size={20} color="#FFFFFF" />
                      <Text style={styles.adviceButtonText}>
                        Investir {getInvestmentAdvice(selectedInvestmentType.name).minAmount.toLocaleString()} FCFA
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryButton}
                      onPress={() => {
                        setShowInvestmentAdvice(false)
                        setTimeout(() => {
                          navigation.navigate("Simulateur" as never)
                        }, 300)
                      }}
                    >
                      <Ionicons name="calculator-outline" size={20} color="#FF6B35" />
                      <Text style={styles.secondaryButtonText}>Simuler d'abord</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Manual Investment Modal */}
      <Modal
        visible={showManualInvestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowManualInvestModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Investissement Libre</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowManualInvestModal(false)
                  setManualAmount("")
                }}
              >
                <Ionicons name="close" size={24} color="#1E1E2D" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Où souhaitez-vous investir ?</Text>
                <View style={styles.manualTypeContainer}>
                  {investmentOptions.map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.manualTypeCard,
                        selectedManualType?.id === option.id && styles.manualTypeCardActive
                      ]}
                      onPress={() => setSelectedManualType(option)}
                    >
                      <View style={[styles.manualTypeIcon, { backgroundColor: option.color }]}>
                        <Ionicons name={option.icon as any} size={20} color="#FFFFFF" />
                      </View>
                      <Text style={[
                        styles.manualTypeLabel,
                        selectedManualType?.id === option.id && styles.manualTypeLabelActive
                      ]}>
                        {option.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Quel montant souhaitez-vous investir ?</Text>
                <View style={styles.amountInputWrapper}>
                  <TextInput
                    style={styles.largeAmountInput}
                    placeholder="0"
                    value={manualAmount}
                    onChangeText={setManualAmount}
                    keyboardType="numeric"
                    placeholderTextColor="#AEAEB2"
                    autoFocus={true}
                  />
                  <Text style={styles.currencyLabel}>FCFA</Text>
                </View>
                <Text style={styles.balanceInfo}>
                  Solde disponible : {balance.toLocaleString()} FCFA
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.modalMainButton,
                  (!manualAmount || parseFloat(manualAmount) <= 0 || parseFloat(manualAmount) > balance) && styles.modalButtonDisabled
                ]}
                onPress={handleManualInvest}
                disabled={!manualAmount || parseFloat(manualAmount) <= 0 || parseFloat(manualAmount) > balance}
              >
                <Text style={styles.modalButtonText}>Confirmer l'investissement</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  portfolioDashboard: {
    backgroundColor: "#1E1E2D",
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  portfolioHeader: {
    marginBottom: 24,
  },
  portfolioHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  portfolioIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  portfolioLabel: {
    fontSize: 14,
    color: "#8E8E93",
    marginBottom: 8,
    fontWeight: "500",
  },
  portfolioAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  portfolioStats: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  portfolioStatCard: {
    flex: 1,
    alignItems: "center",
  },
  portfolioStatIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  portfolioStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginHorizontal: 12,
  },
  portfolioStatValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 8,
    marginBottom: 4,
  },
  portfolioStatLabel: {
    fontSize: 12,
    color: "#8E8E93",
    textAlign: "center",
    minHeight: 16,
  },
  shadowInvestCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  shadowInvestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  shadowInvestTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shadowInvestTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  shadowInvestDescription: {
    fontSize: 14,
    color: "#6E6E73",
    lineHeight: 20,
    marginBottom: 16,
  },
  locationTrackingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#E8F0FF",
    borderRadius: 12,
    marginBottom: 16,
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#1E1E2D",
  },
  locationTrackingText: {
    fontSize: 12,
    color: "#1E1E2D",
    fontWeight: "500",
  },
  shadowInvestStats: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: "#6E6E73",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
  },
  shadowInvestButton: {
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  shadowInvestButtonDisabled: {
    backgroundColor: "#E5E5EA",
  },
  shadowInvestButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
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
  optionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  optionDetails: {
    flex: 1,
  },
  optionName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    color: "#6E6E73",
  },
  investmentCard: {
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
  investmentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  investmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  investmentType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  investmentDate: {
    fontSize: 13,
    color: "#6E6E73",
  },
  investmentAmountContainer: {
    alignItems: "flex-end",
  },
  investmentAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  investmentCurrency: {
    fontSize: 11,
    color: "#6E6E73",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  modalBody: {
    padding: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F5F5F7",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1E1E2D",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  inputHint: {
    fontSize: 12,
    color: "#6E6E73",
    marginTop: 4,
  },
  inputLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#F5F5F7",
  },
  locationButtonText: {
    fontSize: 12,
    color: "#FF6B35",
    fontWeight: "600",
  },
  detectedLocation: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    backgroundColor: "#E8F0FF",
    borderRadius: 12,
    marginBottom: 12,
  },
  detectedLocationContent: {
    flex: 1,
  },
  detectedLocationText: {
    fontSize: 13,
    color: "#1E1E2D",
    fontWeight: "600",
    marginBottom: 2,
  },
  detectedLocationType: {
    fontSize: 11,
    color: "#6E6E73",
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F5F5F7",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  chipSelected: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  chipText: {
    fontSize: 14,
    color: "#1E1E2D",
  },
  chipTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  modalButton: {
    backgroundColor: "#1E1E2D",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  settingItem: {
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 14,
    color: "#6E6E73",
    marginBottom: 8,
  },
  adviceCard: {
    backgroundColor: "#F5F5F7",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  adviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  adviceIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  adviceMeta: {
    flex: 1,
  },
  adviceTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 8,
  },
  riskBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF4E6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  riskText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF6B35",
  },
  adviceContent: {
    marginBottom: 24,
  },
  adviceText: {
    fontSize: 15,
    lineHeight: 24,
    color: "#1E1E2D",
  },
  investmentActions: {
    gap: 12,
    marginTop: 8,
  },
  adviceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1E1E2D",
    borderRadius: 12,
    paddingVertical: 16,
  },
  adviceButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: "#FF6B35",
  },
  secondaryButtonText: {
    color: "#FF6B35",
    fontSize: 16,
    fontWeight: "600",
  },
  manualActionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#F2F2F7",
  },
  manualActionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  manualActionContent: {
    flex: 1,
  },
  manualActionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  manualActionSubtitle: {
    fontSize: 12,
    color: "#6E6E73",
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  manualTypeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  manualTypeCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  manualTypeCardActive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FF6B35",
  },
  manualTypeIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  manualTypeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6E6E73",
  },
  manualTypeLabelActive: {
    color: "#1E1E2D",
  },
  amountInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  largeAmountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: "bold",
    color: "#1E1E2D",
    padding: 0,
  },
  currencyLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FF6B35",
    marginLeft: 10,
  },
  balanceInfo: {
    marginTop: 8,
    fontSize: 13,
    color: "#8E8E93",
    textAlign: "right",
  },
  modalMainButton: {
    backgroundColor: "#1E1E2D",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 8,
  },
  modalButtonDisabled: {
    backgroundColor: "#AEAEB2",
    opacity: 0.6,
  },
})
