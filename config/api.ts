/**
 * Configuration de l'API pour les services externes
 * 
 * IMPORTANT : Ne commitez JAMAIS ces clés dans le repository public !
 * Utilisez des variables d'environnement ou un fichier .env.local
 */

// Configuration Twilio WhatsApp
export const TWILIO_CONFIG = {
  // URL de votre backend API qui gère l'envoi WhatsApp
  // En développement, vous pouvez utiliser un service comme ngrok pour exposer votre backend local
  API_URL: process.env.EXPO_PUBLIC_API_URL || "https://votre-api.com",
  
  // Endpoint pour l'envoi de messages WhatsApp
  WHATSAPP_ENDPOINT: "/api/whatsapp/send-otp",
  
  // Clés API (à stocker côté backend, jamais côté client)
  // Ces valeurs ne sont utilisées que si vous faites l'appel directement depuis le client
  // (non recommandé pour la sécurité)
  ACCOUNT_SID: process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID || "",
  AUTH_TOKEN: process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN || "",
  WHATSAPP_FROM: process.env.EXPO_PUBLIC_TWILIO_WHATSAPP_FROM || "whatsapp:+14155238886",
}

// Mode de fonctionnement
export const API_MODE = {
  // 'simulation' : Mode simulation (pour développement)
  // 'production' : Mode production avec vraie API
  MODE: process.env.EXPO_PUBLIC_API_MODE || "simulation",
}



