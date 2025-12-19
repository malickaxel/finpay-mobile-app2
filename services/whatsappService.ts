/**
 * Service d'envoi de codes OTP via WhatsApp
 * 
 * Ce service supporte deux modes :
 * 1. Simulation : Pour le développement (par défaut)
 * 2. Production : Utilise une vraie API backend avec Twilio WhatsApp
 * 
 * Configuration requise :
 * - Créer un fichier .env avec EXPO_PUBLIC_API_URL et EXPO_PUBLIC_API_MODE
 * - Configurer votre backend pour utiliser Twilio WhatsApp API
 */

import { TWILIO_CONFIG, API_MODE } from "../config/api"

interface SendOTPParams {
  phoneNumber: string
  code: string
}

interface ApiResponse {
  success: boolean
  message?: string
  error?: string
}

/**
 * Envoie un code OTP via WhatsApp
 * @param phoneNumber - Numéro de téléphone au format international (ex: +225XXXXXXXXX)
 * @param code - Code OTP à envoyer
 * @returns Promise<boolean> - true si l'envoi a réussi
 */
export async function sendOTPToWhatsApp({ phoneNumber, code }: SendOTPParams): Promise<boolean> {
  // Mode simulation (développement) - Par défaut si non défini ou si explicitement "simulation"
  // Seulement en mode "production" explicite on fait une vraie requête réseau
  const isProductionMode = API_MODE.MODE === "production"
  
  if (!isProductionMode) {
    // Mode simulation - Pas de requête réseau
    console.log(`[SIMULATION] Envoi du code OTP ${code} à ${phoneNumber} via WhatsApp`)
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true)
      }, 1000)
    })
  }

  // Mode production - Appel à l'API backend (seulement si explicitement en mode production)
  try {
    const apiUrl = `${TWILIO_CONFIG.API_URL}${TWILIO_CONFIG.WHATSAPP_ENDPOINT}`
    
    const message = `🔐 *Code de vérification Finpay*\n\nVotre code est : *${code}*\n\nCe code expire dans 5 minutes.\n\nNe partagez jamais ce code avec personne.`

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Ajoutez votre clé API si nécessaire
        // "Authorization": `Bearer ${YOUR_API_KEY}`
      },
      body: JSON.stringify({
        to: phoneNumber,
        message: message,
        code: code,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Erreur HTTP: ${response.status}`)
    }

    const data: ApiResponse = await response.json()
    
    if (data.success) {
      console.log(`[PRODUCTION] Code OTP envoyé avec succès à ${phoneNumber}`)
      return true
    } else {
      throw new Error(data.error || "Échec de l'envoi du code OTP")
    }
  } catch (error) {
    console.error("Erreur lors de l'envoi du code OTP:", error)
    // En production, on retourne false en cas d'erreur
    return false
  }
}

/**
 * Exemple d'implémentation backend avec Twilio (Node.js/Express)
 * 
 * npm install twilio
 * 
 * const twilio = require('twilio');
 * const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
 * 
 * app.post('/send-whatsapp-otp', async (req, res) => {
 *   const { to, message } = req.body;
 *   
 *   try {
 *     const message = await client.messages.create({
 *       from: 'whatsapp:+14155238886', // Numéro Twilio WhatsApp
 *       to: `whatsapp:${to}`,
 *       body: message
 *     });
 *     
 *     res.json({ success: true, sid: message.sid });
 *   } catch (error) {
 *     res.status(500).json({ success: false, error: error.message });
 *   }
 * });
 */

