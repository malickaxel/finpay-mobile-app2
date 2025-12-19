"use client"

import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useUser } from "../../contexts/UserContext"

interface NameInputScreenProps {
  onComplete: () => void
}

export default function NameInputScreen({ onComplete }: NameInputScreenProps) {
  const [name, setName] = useState("")
  const navigation = useNavigation()
  const { setUserName } = useUser()

  const handleValidate = () => {
    Keyboard.dismiss()
    if (name.trim().length > 0) {
      setUserName(name.trim())
      onComplete()
    }
  }

  const handleBack = () => {
    Keyboard.dismiss()
    navigation.goBack()
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="chevron-back" size={28} color="#1E1E2D" />
            </TouchableOpacity>

            <Text style={styles.title}>Bienvenue sur Finpay</Text>
            <Text style={styles.subtitle}>Apprenons à nous connaitre ! Veuillez entrer votre nom complet</Text>

            <Text style={styles.label}>Entrez votre nom complet</Text>

            <TextInput
              style={styles.input}
              placeholder="Nom complet"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              blurOnSubmit={true}
              onSubmitEditing={handleValidate}
            />

            <TouchableOpacity
              style={[styles.button, name.trim().length === 0 && styles.buttonDisabled]}
              onPress={handleValidate}
              disabled={name.trim().length === 0}
            >
              <Text style={styles.buttonText}>Valider</Text>
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 24,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E1E2D",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: "#6E6E73",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    color: "#6E6E73",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    color: "#1E1E2D",
    marginBottom: 32,
  },
  button: {
    backgroundColor: "#1E1E2D",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
})
