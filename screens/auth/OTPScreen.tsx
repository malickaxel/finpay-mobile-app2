"use client"

import { useState, useRef, useEffect } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useUser } from "../../contexts/UserContext"
import { sendOTPToWhatsApp } from "../../services/whatsappService"

interface OTPScreenProps {
  onComplete: () => void
}

export default function OTPScreen({ onComplete }: OTPScreenProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [generatedCode, setGeneratedCode] = useState("")
  const [codeSent, setCodeSent] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const inputs = useRef<Array<TextInput | null>>([])
  const navigation = useNavigation()
  const { phoneNumber } = useUser()

  const autoFillCode = (code: string) => {
    const codeArray = code.split("")
    setOtp(codeArray)
    // Focus sur le dernier champ après un court délai
    setTimeout(() => {
      inputs.current[5]?.focus()
      Keyboard.dismiss()
    }, 100)
  }

  const handleSendOTP = async (code: string) => {
    const phoneWithCountryCode = phoneNumber ? `+225${phoneNumber}` : undefined
    
    // Envoi du code via WhatsApp (simulation pour le développement)
    const success = await sendOTPToWhatsApp({
      phoneNumber: phoneWithCountryCode || "+225XXXXXXXXX",
      code: code,
    })

    if (success) {
      Alert.alert(
        "Code OTP",
        code,
        [
          {
            text: "OK",
            onPress: () => {
              autoFillCode(code)
            },
          },
        ]
      )
    } else {
      Alert.alert(
        "Erreur",
        "Impossible d'envoyer le code OTP. Veuillez réessayer.",
        [{ text: "OK" }]
      )
    }
  }

  // Simuler l'envoi du code OTP via WhatsApp
  useEffect(() => {
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedCode(code)

    // Simuler l'envoi sur WhatsApp après 1 seconde
    const sendTimer = setTimeout(() => {
      handleSendOTP(code)
      setCodeSent(true)
      setCountdown(60) // 60 secondes avant de pouvoir renvoyer
    }, 1000)

    return () => clearTimeout(sendTimer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Compte à rebours pour renvoyer le code
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleResendCode = () => {
    if (countdown > 0) {
      Alert.alert("Attendez", `Vous pouvez renvoyer le code dans ${countdown} secondes.`)
      return
    }

    const newCode = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedCode(newCode)
    setOtp(["", "", "", "", "", ""])
    handleSendOTP(newCode)
    setCountdown(60)
  }

  const handleChangeText = (text: string, index: number) => {
    const newOtp = [...otp]
    newOtp[index] = text
    setOtp(newOtp)

    if (text && index < 5) {
      inputs.current[index + 1]?.focus()
    } else if (text && index === 5) {
      // Si le dernier champ est rempli, fermer le clavier
      Keyboard.dismiss()
    }
  }

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  const handleValidate = () => {
    Keyboard.dismiss()
    const enteredCode = otp.join("")
    
    if (enteredCode.length !== 6) {
      Alert.alert("Code incomplet", "Veuillez entrer les 6 chiffres du code OTP.")
      return
    }

    if (enteredCode === generatedCode) {
      navigation.navigate("NameInput" as never)
    } else {
      Alert.alert("Code incorrect", "Le code OTP saisi est incorrect. Veuillez réessayer.")
      setOtp(["", "", "", "", "", ""])
      inputs.current[0]?.focus()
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
        <Text style={styles.subtitle}>Entrez le code OTP envoyé sur WhatsApp</Text>

        {codeSent && (
          <View style={styles.whatsappNotification}>
            <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
            <View style={styles.notificationContent}>
              <Text style={styles.notificationTitle}>Code envoyé sur WhatsApp</Text>
              <Text style={styles.notificationText}>
                Vérifiez vos messages WhatsApp pour le code de vérification
              </Text>
            </View>
          </View>
        )}

        <Text style={styles.label}>Entrez le code OTP reçu</Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref)}
              style={styles.otpInput}
              value={digit}
              onChangeText={(text) => handleChangeText(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.resendButton, countdown > 0 && styles.resendButtonDisabled]}
          onPress={handleResendCode}
          disabled={countdown > 0}
        >
          <Ionicons name="refresh-outline" size={16} color={countdown > 0 ? "#8E8E93" : "#FF6B35"} />
          <Text style={[styles.resendText, countdown > 0 && styles.resendTextDisabled]}>
            {countdown > 0 ? `Renvoyer dans ${countdown}s` : "Renvoyer le code"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, !otp.every((d) => d) && styles.buttonDisabled]}
          onPress={handleValidate}
          disabled={!otp.every((d) => d)}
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
  whatsappNotification: {
    flexDirection: "row",
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#25D366",
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1B5E20",
    marginBottom: 4,
  },
  notificationText: {
    fontSize: 12,
    color: "#2E7D32",
    lineHeight: 18,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 8,
  },
  otpInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 16,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    color: "#1E1E2D",
  },
  resendButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 32,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendText: {
    color: "#FF6B35",
    fontSize: 15,
    fontWeight: "600",
  },
  resendTextDisabled: {
    color: "#8E8E93",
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
