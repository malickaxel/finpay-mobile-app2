"use client"

import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Image } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { useUser } from "../../contexts/UserContext"
import AsyncStorage from "@react-native-async-storage/async-storage"

interface PhoneInputScreenProps {
  onComplete: () => void
}

export default function PhoneInputScreen({ onComplete }: PhoneInputScreenProps) {
  const [phoneNumber, setPhoneNumber] = useState("")
  const navigation = useNavigation()
  const { setPhoneNumber: setUserPhoneNumber } = useUser()

  const handleContinue = () => {
    Keyboard.dismiss()
    if (phoneNumber.length >= 8) {
      setUserPhoneNumber(phoneNumber)
      navigation.navigate("OTP" as never)
    }
  }

  // DEV ONLY: Bypass auth for development
  const handleDevSkipAuth = async () => {
    try {
      await AsyncStorage.setItem('@finpay:auth_state', 'true')
      await AsyncStorage.setItem('@finpay:onboarding_completed', 'true')
      // Recharger pour appliquer les changements
      if (__DEV__) {
        const { DevSettings } = require('react-native')
        DevSettings.reload()
      }
    } catch (error) {
      console.error('Error skipping auth:', error)
    }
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
            <View style={styles.logoContainer}>
              <Image
                source={require("../../assets/logocarte.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.title}>Bienvenue sur Finpay</Text>
            <Text style={styles.subtitle}>Veuillez saisir votre numéro de téléphone ci-dessous</Text>

            <View style={styles.inputContainer}>
              <View style={styles.countryCode}>
                <Text style={styles.flag}>🇨🇮</Text>
                <Text style={styles.code}>+225</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="XX XX XX XX"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                maxLength={10}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={handleContinue}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, phoneNumber.length < 8 && styles.buttonDisabled]}
              onPress={handleContinue}
              disabled={phoneNumber.length < 8}
            >
              <Text style={styles.buttonText}>Se Connecter</Text>
            </TouchableOpacity>

            {/* DEV ONLY: Skip Auth Button */}
            {/* {__DEV__ && (
              <TouchableOpacity
                style={styles.devButton}
                onPress={handleDevSkipAuth}
              >
                <Text style={styles.devButtonText}>🚀 DEV: Bypass Auth</Text>
              </TouchableOpacity>
            )} */}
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
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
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
  inputContainer: {
    flexDirection: "row",
    marginBottom: 32,
    gap: 12,
  },
  countryCode: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    gap: 8,
  },
  flag: {
    fontSize: 24,
  },
  code: {
    fontSize: 16,
    color: "#1E1E2D",
    fontWeight: "600",
  },
  input: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    color: "#1E1E2D",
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
  devButton: {
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
    borderWidth: 2,
    borderColor: "#FF8C5A",
  },
  devButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
})
