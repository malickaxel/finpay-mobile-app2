"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import * as Speech from "expo-speech"
import { useData } from "../../contexts/DataContext"
import { useNavigation } from "@react-navigation/native"

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
  action?: string
}

const QUICK_ACTIONS = [
  { id: "1", label: "💡 Conseils épargne", action: "conseil_epargne" },
  { id: "2", label: "📊 Analyser budget", action: "analyser_budget" },
  { id: "3", label: "💰 Simuler investissement", action: "simuler_investissement" },
  { id: "4", label: "🎯 Créer défi", action: "creer_defi" },
  { id: "5", label: "📈 Marchés financiers", action: "marches_financiers" },
  { id: "6", label: "🔒 Shadow Invest", action: "shadow_invest" },
]

export default function ChatbotScreen() {
  const navigation = useNavigation()
  const { balance, transactions, budgetCategories, challenges, investments, shadowInvestSettings } = useData()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Bonjour ! Je suis Fyn, votre assistant financier IA. Je peux vous aider avec l'épargne, l'investissement, le budget et bien plus. Comment puis-je vous aider aujourd'hui ?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputText, setInputText] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null)
  const scrollViewRef = useRef<ScrollView>(null)

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true })
  }, [messages])

  const generateAIResponse = (userMessage: string, action?: string): string => {
    const message = userMessage.toLowerCase()
    const actionType = action || ""

    // Actions rapides
    if (actionType === "conseil_epargne") {
      return `💡 Conseils d'épargne :

1. Règle des 50/30/20 : 50% besoins, 30% envies, 20% épargne
2. Épargne automatique : Configurez un virement automatique
3. Défis d'épargne : Relevez nos défis pour rester motivé
4. Shadow Invest : Investissez automatiquement vos petits montants

Votre solde actuel : ${balance.toLocaleString()} FCFA. Voulez-vous créer un défi d'épargne ?`
    }

    if (actionType === "analyser_budget") {
      const totalSpent = transactions
        .filter((t) => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)
      const totalBudget = budgetCategories.reduce((sum, cat) => sum + cat.limit, 0)
      const percentage = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : "0"

      return `📊 Analyse de votre budget :

• Budget total : ${totalBudget.toLocaleString()} FCFA
• Dépenses : ${totalSpent.toLocaleString()} FCFA
• Utilisation : ${percentage}%

${parseFloat(percentage) > 80
          ? "⚠️ Attention : Vous approchez de votre limite de budget !"
          : "✅ Votre budget est bien géré."}

Catégories principales :
${budgetCategories.slice(0, 3).map((cat) => `• ${cat.name} : ${cat.limit.toLocaleString()} FCFA`).join("\n")}`
    }

    if (actionType === "simuler_investissement") {
      return `💰 Simulation d'investissement :

Je peux vous aider à simuler différents scénarios d'investissement :

• Compte d'épargne : Taux de 2-4% par an
• Investissement long terme : Potentiel de 6-10% par an
• Shadow Invest : Investissements automatiques de petits montants

Voulez-vous que je vous guide vers le simulateur pour calculer vos gains potentiels ?`
    }

    if (actionType === "creer_defi") {
      const activeChallenges = challenges.filter((c) => c.isActive).length
      return `🎯 Créer un défi d'épargne :

Vous avez actuellement ${activeChallenges} défi(s) actif(s).

Je peux vous proposer :
• Défi 30 jours d'épargne (150 000 FCFA)
• Défi hebdomadaire (100 000 FCFA)
• Défi mensuel (300 000 FCFA)

Quel défi vous intéresse ? Je peux le créer pour vous !`
    }

    if (actionType === "marches_financiers") {
      return `📈 Marchés financiers :

Voici les opportunités actuelles :

• Actions : Diversification recommandée
• FCP (Fonds Communs de Placement) : Risque modéré, rendement stable
• Crypto-actifs : Risque élevé, potentiel de rendement élevé

💡 Conseil Fyn : Commencez par des investissements à faible risque et diversifiez progressivement.

Voulez-vous en savoir plus sur un type d'investissement spécifique ?`
    }

    if (actionType === "shadow_invest") {
      const shadowCount = investments.filter((inv) => inv.shadowInvest).length
      return `🔒 Shadow Invest :

Shadow Invest vous permet d'investir automatiquement de petits montants selon votre contexte.

Statistiques :
• Investissements Shadow : ${shadowCount}
• Statut : ${shadowInvestSettings.enabled ? "✅ Activé" : "❌ Désactivé"}
• Limite quotidienne : ${shadowInvestSettings.maxAmountPerDay} FCFA

Comment ça marche :
1. Activez Shadow Invest dans les paramètres
2. Configurez vos limites (min: ${shadowInvestSettings.minAmount}, max: ${shadowInvestSettings.maxAmount} FCFA)
3. Investissez automatiquement selon votre localisation et contexte

Voulez-vous que je vous guide pour activer Shadow Invest ?`
    }

    // Conversations normales et salutations
    if (
      message.includes("salut") ||
      message.includes("bonjour") ||
      message.includes("bonsoir") ||
      message.includes("hello") ||
      message.includes("hey") ||
      message.includes("bon matin") ||
      message.includes("bon après-midi")
    ) {
      const hour = new Date().getHours()
      let timeGreeting = "Bonjour"
      if (hour < 12) timeGreeting = "Bonjour"
      else if (hour < 18) timeGreeting = "Bon après-midi"
      else timeGreeting = "Bonsoir"

      const greetings = [
        `${timeGreeting} ! Comment puis-je vous aider aujourd'hui ? 😊`,
        `${timeGreeting} ! Je suis là pour vous aider avec vos finances. Que souhaitez-vous savoir ?`,
        `${timeGreeting} ! Ravi de vous revoir. Comment allez-vous ?`,
        `${timeGreeting} ! Prêt à gérer vos finances ensemble ? 💰`,
      ]
      return greetings[Math.floor(Math.random() * greetings.length)]
    }

    if (
      message.includes("comment tu vas") ||
      message.includes("ça va") ||
      message.includes("comment allez-vous") ||
      message.includes("comment vas-tu") ||
      message.includes("comment ça va") ||
      message.includes("tu vas bien") ||
      message.includes("comment vous portez-vous")
    ) {
      const responses = [
        `Je vais très bien, merci de demander ! 😊 Je suis toujours prêt à vous aider avec vos questions financières. Comment allez-vous de votre côté ?`,
        `Parfaitement ! Je suis là pour vous accompagner dans la gestion de vos finances. Et vous, comment vous sentez-vous aujourd'hui ?`,
        `Très bien, merci ! Je suis toujours disponible pour vous aider. Y a-t-il quelque chose concernant vos finances que je puisse vous aider à améliorer ?`,
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    if (
      message.includes("merci") ||
      message.includes("thanks") ||
      message.includes("thank you") ||
      message.includes("merci beaucoup") ||
      message.includes("je te remercie")
    ) {
      const responses = [
        `De rien ! C'est un plaisir de vous aider. 😊 N'hésitez pas si vous avez d'autres questions !`,
        `Avec plaisir ! Je suis toujours là pour vous accompagner dans vos finances. 💰`,
        `Pas de souci ! N'hésitez pas à revenir si vous avez besoin d'aide. Bonne continuation !`,
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    if (
      message.includes("au revoir") ||
      message.includes("bye") ||
      message.includes("à bientôt") ||
      message.includes("à plus") ||
      message.includes("à tout à l'heure") ||
      message.includes("salut")
    ) {
      const responses = [
        `Au revoir ! À bientôt ! 👋 N'oubliez pas de suivre vos finances régulièrement.`,
        `À bientôt ! Revenez quand vous voulez pour continuer à progresser vers vos objectifs financiers. 💰`,
        `À plus tard ! Bonne gestion de vos finances ! 😊`,
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    if (
      message.includes("qui es-tu") ||
      message.includes("qui êtes-vous") ||
      message.includes("présente-toi") ||
      message.includes("qui es tu") ||
      message.includes("c'est qui fyn") ||
      message.includes("tu es qui")
    ) {
      const responses = [
        `Je suis Fyn, votre assistant financier IA ! 🤖✨

Je suis là pour vous aider à :
• 💰 Mieux gérer votre épargne
• 📊 Analyser et optimiser votre budget
• 📈 Comprendre l'investissement
• 🎯 Créer et suivre des défis d'épargne
• 🔒 Utiliser Shadow Invest intelligemment
• 💡 Apprendre les bases de la finance

Je peux répondre à vos questions, vous donner des conseils personnalisés et vous guider dans vos décisions financières. Comment puis-je vous aider aujourd'hui ?`,
        `Salut ! Je suis Fyn, ton assistant financier personnel. 💰

Mon rôle est de t'aider à :
• Gérer ton épargne efficacement
• Optimiser ton budget
• Comprendre l'investissement
• Créer des défis motivants
• Utiliser Shadow Invest

Dis-moi, comment puis-je t'aider aujourd'hui ?`,
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    if (
      message.includes("aide") ||
      message.includes("help") ||
      message.includes("que peux-tu faire") ||
      message.includes("tu peux faire quoi") ||
      message.includes("comment tu peux m'aider") ||
      message.includes("fonctionnalités")
    ) {
      const responses = [
        `Je peux vous aider avec de nombreuses choses ! Voici ce que je fais :

💰 Épargne : Conseils, stratégies, création de défis
📊 Budget : Analyse, catégorisation, suivi des dépenses
📈 Investissement : Simulations, conseils, Shadow Invest
🎯 Défis : Création, suivi, motivation
💡 Éducation : Apprendre la finance, comprendre les marchés

Utilisez les actions rapides ci-dessus ou posez-moi une question spécifique !`,
        `Voici ce que je peux faire pour vous :

• Vous donner des conseils personnalisés sur l'épargne
• Analyser votre budget et vous aider à l'optimiser
• Vous expliquer les différents types d'investissements
• Créer des défis d'épargne sur mesure
• Vous guider dans l'utilisation de Shadow Invest
• Répondre à toutes vos questions financières

Que souhaitez-vous faire en premier ?`,
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    // Réponses intelligentes basées sur le contexte
    if (message.includes("épargne") || message.includes("économiser")) {
      return `Pour épargner efficacement, je vous recommande :

1. Définir un objectif : Fixez-vous un montant et une date
2. Créer un défi : Utilisez nos défis d'épargne pour rester motivé
3. Automatiser : Configurez des virements automatiques
4. Shadow Invest : Investissez vos petits montants résiduels

Votre solde actuel : ${balance.toLocaleString()} FCFA. Voulez-vous créer un défi d'épargne ?`
    }

    if (message.includes("budget") || message.includes("dépense")) {
      const totalSpent = transactions
        .filter((t) => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)
      return `Pour mieux gérer votre budget :

1. Catégorisez vos dépenses : Organisez vos transactions
2. Suivez vos limites : Respectez les budgets par catégorie
3. Analysez régulièrement : Consultez vos statistiques

Dépenses totales ce mois : ${totalSpent.toLocaleString()} FCFA

Voulez-vous que j'analyse votre budget en détail ?`
    }

    if (message.includes("investir") || message.includes("investissement")) {
      return `Pour investir intelligemment :

1. Commencez petit : Utilisez Shadow Invest pour débuter
2. Diversifiez : Répartissez vos investissements
3. Long terme : Privilégiez les investissements durables
4. Éduquez-vous : Apprenez les bases de la finance

Je peux vous aider à :
• Simuler vos investissements
• Choisir le bon type d'investissement
• Configurer Shadow Invest

Par quoi souhaitez-vous commencer ?`
    }

    if (message.includes("défi") || message.includes("challenge")) {
      const activeChallenges = challenges.filter((c) => c.isActive)
      return `Les défis d'épargne sont un excellent moyen de rester motivé !

Vous avez ${activeChallenges.length} défi(s) actif(s).

Je peux vous aider à :
• Créer un nouveau défi
• Suivre votre progression
• Gagner des badges

Quel type de défi vous intéresse ?`
    }

    // Questions sur les investissements spécifiques
    if (message.includes("bourse") || message.includes("actions") || message.includes("etf")) {
      return `📈 Marchés Boursiers :

Les actions et ETFs sont d'excellents moyens d'investir à long terme.

Pourquoi investir en bourse ?
• Potentiel de rendement : 6-12% par an en moyenne
• Diversification avec les ETFs
• Liquidité : vous pouvez vendre quand vous voulez

Ma recommandation :
1. Commencez avec 50 000 - 200 000 FCFA
2. Choisissez des ETFs diversifiés (moins risqué)
3. Investissez régulièrement (stratégie DCA)
4. Gardez long terme (5+ ans)

Voulez-vous que je vous guide vers le simulateur pour voir vos gains potentiels ?`
    }

    if (message.includes("fcp") || message.includes("fonds commun") || message.includes("fonds")) {
      return `💼 Fonds Communs de Placement (FCP) :

Les FCP sont parfaits pour débuter en investissement !

Avantages :
• Gestion professionnelle
• Diversification automatique
• Risque modéré (4-7% par an)
• Pas besoin de suivre quotidiennement

Idéal si vous :
• Débutez en investissement
• Voulez la simplicité
• Préférez un risque modéré
• N'avez pas le temps de gérer

Montant recommandé : 100 000 - 500 000 FCFA

Souhaitez-vous investir dans un FCP maintenant ?`
    }

    if (message.includes("crypto") || message.includes("bitcoin") || message.includes("ethereum")) {
      return `₿ Crypto-actifs :

⚠️ ATTENTION : Investissement à très haut risque !

Les crypto-actifs peuvent :
• Offrir des rendements très élevés
• Perdre 50%+ de valeur rapidement
• Être très volatiles

Ma recommandation Fyn :
1. N'investissez QUE ce que vous pouvez perdre (max 5-10% du portefeuille)
2. Commencez petit : 50 000 - 100 000 FCFA
3. Privilégiez Bitcoin et Ethereum (plus stables)
4. Adoptez une stratégie long terme (HODL)
5. Ne jamais investir sous l'émotion ou la FOMO

Règle d'or : Si vous ne pouvez pas vous permettre de perdre cet argent, n'investissez pas en crypto.

Voulez-vous en savoir plus ou préférez-vous des investissements moins risqués ?`
    }

    // Questions générales sur la finance
    if (
      message.includes("comment") &&
      (message.includes("commencer") || message.includes("débuter") || message.includes("démarrer"))
    ) {
      return `Pour commencer votre parcours financier, je vous recommande :

1. Établir un budget 📊
• Catégorisez vos dépenses
• Fixez des limites par catégorie
• Suivez régulièrement

2. Créer un fonds d'urgence 💰
• Épargnez 3-6 mois de dépenses
• Placez-le dans un compte accessible
• C'est votre filet de sécurité

3. Commencer à investir 📈
• Utilisez Shadow Invest pour débuter petit
• Essayez les FCP (risque modéré)
• Investissez régulièrement

4. Se fixer des objectifs 🎯
• Court terme (vacances, achat)
• Long terme (retraite, projet)
• Créez des défis pour rester motivé

Votre solde actuel : ${balance.toLocaleString()} FCFA. Par quoi souhaitez-vous commencer ?`
    }

    if (message.includes("conseil") || message.includes("recommandation") || message.includes("suggestion")) {
      return `Voici mes meilleurs conseils financiers personnalisés pour vous :

Basé sur votre situation :
• Solde : ${balance.toLocaleString()} FCFA
• Investissements : ${investments.length}
• Défis actifs : ${challenges.filter((c) => c.isActive).length}

Mes recommandations :
1. Épargne : Créez un défi d'épargne pour rester motivé
2. Budget : Catégorisez vos dépenses pour mieux contrôler
3. Investissement : Commencez avec Shadow Invest ou les FCP
4. Éducation : Utilisez le simulateur pour comprendre les rendements

Quel aspect souhaitez-vous améliorer en priorité ?`
    }

    // Réponse par défaut améliorée
    return `Je comprends votre question. En tant qu'assistant financier IA, je peux vous aider avec :

💰 Épargne : Conseils, défis, objectifs, stratégies
📊 Budget : Analyse, catégorisation, suivi, optimisation
📈 Investissement : Simulations, conseils, Shadow Invest, bourse, FCP, crypto
🎯 Défis : Création, suivi, récompenses, motivation
💡 Éducation financière : Apprendre les bases, comprendre les marchés

Posez-moi une question spécifique comme :
• "Comment commencer à investir ?"
• "Qu'est-ce qu'un FCP ?"
• "Dois-je investir en crypto ?"
• "Comment gérer mon budget ?"

Ou utilisez les actions rapides ci-dessus ! 😊`
  }

  const handleSend = () => {
    if (inputText.trim()) {
      const userMessage: Message = {
        id: Date.now().toString(),
        text: inputText,
        isUser: true,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, userMessage])
      setInputText("")

      // Simuler une réponse IA après un court délai
      setTimeout(() => {
        const responseText = generateAIResponse(inputText)
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: responseText,
          isUser: false,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, aiResponse])

        // Auto-play removed
        // speakResponse(responseText)
      }, 500)
    }
  }

  const speakResponse = (text: string, messageId: string) => {
    if (isSpeaking && speakingMessageId === messageId) {
      Speech.stop()
      setIsSpeaking(false)
      setSpeakingMessageId(null)
    } else {
      if (isSpeaking) {
        Speech.stop()
      }
      setIsSpeaking(true)
      setSpeakingMessageId(messageId)

      const cleanText = text
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/💡|💰|📊|📈|🎯|🔒|✅|⚠️|❌|😊|👋|🤖|✨/g, "")
        .trim()

      Speech.speak(cleanText, {
        language: "fr-FR",
        pitch: 1.0,
        rate: 0.9,
        onDone: () => {
          setIsSpeaking(false)
          setSpeakingMessageId(null)
        },
        onStopped: () => {
          setIsSpeaking(false)
          setSpeakingMessageId(null)
        },
        onError: () => {
          setIsSpeaking(false)
          setSpeakingMessageId(null)
        },
      })
    }
  }

  const handleVoiceInput = () => {
    if (isListening) {
      // Arrêter l'écoute
      setIsListening(false)
      Alert.alert("Reconnaissance vocale", "Pour utiliser la reconnaissance vocale, vous pouvez taper votre message. Cette fonctionnalité nécessite des permissions supplémentaires.")
    } else {
      // Démarrer l'écoute (simulation - nécessiterait expo-speech ou une autre librairie)
      setIsListening(true)
      Alert.alert(
        "Reconnaissance vocale",
        "La reconnaissance vocale vocale complète nécessite des permissions supplémentaires. Pour l'instant, vous pouvez taper votre message et je lirai mes réponses à voix haute !",
        [
          {
            text: "OK",
            onPress: () => setIsListening(false),
          },
        ]
      )
    }
  }

  const handleQuickAction = (action: string, label: string) => {
    const actionMessage: Message = {
      id: Date.now().toString(),
      text: label,
      isUser: true,
      timestamp: new Date(),
      action,
    }
    setMessages((prev) => [...prev, actionMessage])

    setTimeout(() => {
      const responseText = generateAIResponse(label, action)
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])

      // Auto-play removed
      // speakResponse(responseText)
    }, 500)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.botAvatar}>
            <Image
              source={require("../../assets/slide3.png")}
              style={styles.botAvatarImage}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>Fyn</Text>
            <Text style={styles.headerSubtitle}>Assistant IA Financier</Text>
          </View>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-vertical" size={24} color="#1E1E2D" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.isUser ? styles.userMessage : styles.botMessage,
              ]}
            >
              {!message.isUser && (
                <View style={styles.botHeaderContainer}>
                  <View style={styles.botIcon}>
                    <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                  </View>
                  <TouchableOpacity
                    onPress={() => speakResponse(message.text, message.id)}
                    style={styles.audioButton}
                  >
                    <Ionicons
                      name={speakingMessageId === message.id ? "volume-high" : "volume-medium-outline"}
                      size={18}
                      color={speakingMessageId === message.id ? "#FF6B35" : "#8E8E93"}
                    />
                  </TouchableOpacity>
                </View>
              )}
              <Text
                style={[
                  styles.messageText,
                  message.isUser ? styles.userMessageText : styles.botMessageText,
                ]}
              >
                {message.text}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Quick Actions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.quickActionsContainer}
          contentContainerStyle={styles.quickActionsContent}
        >
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickAction}
              onPress={() => handleQuickAction(action.action, action.label)}
            >
              <Text style={styles.quickActionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
            onPress={handleVoiceInput}
          >
            <Ionicons
              name={isListening ? "mic" : "mic-outline"}
              size={22}
              color={isListening ? "#FFFFFF" : "#FF6B35"}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Posez une question à Fyn..."
            placeholderTextColor="#8E8E93"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          {isSpeaking && (
            <View style={styles.speakingIndicator}>
              <Ionicons name="volume-high" size={18} color="#FF6B35" />
            </View>
          )}
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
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
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  botAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  botAvatarImage: {
    width: 36,
    height: 36,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6E6E73",
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 24,
    gap: 16,
    paddingBottom: 100,
  },
  messageBubble: {
    maxWidth: "85%",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#1E1E2D",
    borderBottomRightRadius: 4,
  },
  botMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  botIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FF6B35",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  botHeaderContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginRight: 4,
  },
  audioButton: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  userMessageText: {
    color: "#FFFFFF",
  },
  botMessageText: {
    color: "#1E1E2D",
  },
  quickActionsContainer: {
    maxHeight: 60,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  quickActionsContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  quickAction: {
    backgroundColor: "#F5F5F7",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    marginRight: 8,
  },
  quickActionText: {
    color: "#1E1E2D",
    fontSize: 13,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#F5F5F7",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    color: "#1E1E2D",
    minHeight: 44,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FF6B35",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#E5E5EA",
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F7",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  voiceButtonActive: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  speakingIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
  },
})
