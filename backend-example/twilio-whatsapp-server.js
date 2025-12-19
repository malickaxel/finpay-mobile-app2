/**
 * EXEMPLE DE BACKEND POUR TWILIO WHATSAPP
 * 
 * Ce fichier est un exemple de serveur Node.js/Express pour envoyer des OTP via WhatsApp
 * 
 * Installation :
 * npm install express twilio cors dotenv
 * 
 * Configuration :
 * 1. Créez un compte Twilio : https://www.twilio.com/
 * 2. Obtenez votre Account SID et Auth Token
 * 3. Configurez WhatsApp Sandbox ou WhatsApp Business API
 * 4. Créez un fichier .env avec vos clés
 * 
 * Variables d'environnement (.env) :
 * TWILIO_ACCOUNT_SID=your_account_sid
 * TWILIO_AUTH_TOKEN=your_auth_token
 * TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
 * PORT=3000
 */

require('dotenv').config()
const express = require('express')
const twilio = require('twilio')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Initialiser le client Twilio
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

/**
 * Endpoint pour envoyer un code OTP via WhatsApp
 * POST /api/whatsapp/send-otp
 * 
 * Body:
 * {
 *   "to": "+225XXXXXXXXX",
 *   "message": "Votre code est 123456",
 *   "code": "123456"
 * }
 */
app.post('/api/whatsapp/send-otp', async (req, res) => {
  try {
    const { to, message, code } = req.body

    // Validation
    if (!to || !message || !code) {
      return res.status(400).json({
        success: false,
        error: 'Les champs to, message et code sont requis'
      })
    }

    // Vérifier le format du numéro (doit commencer par +)
    if (!to.startsWith('+')) {
      return res.status(400).json({
        success: false,
        error: 'Le numéro doit être au format international (ex: +225XXXXXXXXX)'
      })
    }

    // Envoyer le message via Twilio WhatsApp
    const twilioMessage = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886',
      to: `whatsapp:${to}`,
      body: message
    })

    console.log(`Message WhatsApp envoyé avec succès. SID: ${twilioMessage.sid}`)

    res.json({
      success: true,
      message: 'Code OTP envoyé avec succès',
      sid: twilioMessage.sid
    })
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message WhatsApp:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Erreur lors de l\'envoi du message'
    })
  }
})

/**
 * Endpoint de santé
 */
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Twilio WhatsApp API' })
})

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur WhatsApp API démarré sur le port ${PORT}`)
  console.log(`📱 Endpoint: http://localhost:${PORT}/api/whatsapp/send-otp`)
})



