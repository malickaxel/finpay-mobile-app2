# Backend WhatsApp API - Guide d'installation

Ce dossier contient un exemple de backend pour envoyer des codes OTP via WhatsApp en utilisant Twilio.

## Prérequis

1. **Compte Twilio** : Créez un compte sur [twilio.com](https://www.twilio.com/)
2. **Node.js** : Version 14 ou supérieure
3. **npm** ou **yarn**

## Installation

1. **Installer les dépendances** :
```bash
cd backend-example
npm install
```

2. **Configurer les variables d'environnement** :
Créez un fichier `.env` à la racine du dossier `backend-example` :

```env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
PORT=3000
```

3. **Obtenir vos clés Twilio** :
   - Connectez-vous à votre [console Twilio](https://console.twilio.com/)
   - Allez dans "Account" > "API Keys & Tokens"
   - Copiez votre Account SID et Auth Token

4. **Configurer WhatsApp Sandbox** :
   - Dans la console Twilio, allez dans "Messaging" > "Try it out" > "Send a WhatsApp message"
   - Suivez les instructions pour configurer le Sandbox
   - Vous recevrez un numéro WhatsApp de test (ex: `whatsapp:+14155238886`)

## Utilisation

1. **Démarrer le serveur** :
```bash
npm start
# ou
node twilio-whatsapp-server.js
```

2. **Tester l'endpoint** :
```bash
curl -X POST http://localhost:3000/api/whatsapp/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+225XXXXXXXXX",
    "message": "Votre code est 123456",
    "code": "123456"
  }'
```

## Configuration dans l'application mobile

Dans votre application React Native, configurez l'URL de l'API :

1. **Créer un fichier `.env`** à la racine du projet :
```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_API_MODE=production
```

2. **Pour tester sur un appareil physique** :
   - Utilisez l'IP locale de votre machine (ex: `http://192.168.1.100:3000`)
   - Ou utilisez un service comme [ngrok](https://ngrok.com/) pour exposer votre serveur local

## Déploiement en production

Pour déployer en production, vous pouvez utiliser :
- **Heroku** : `heroku create` puis `git push heroku main`
- **Vercel** : `vercel deploy`
- **AWS Lambda** : Utilisez Serverless Framework
- **DigitalOcean** : Déployez sur un Droplet

N'oubliez pas de :
- Configurer les variables d'environnement sur votre plateforme
- Mettre à jour `EXPO_PUBLIC_API_URL` dans l'application mobile
- Utiliser HTTPS en production

## Coûts Twilio

- **Sandbox** : Gratuit pour les tests
- **Production** : Payant selon le nombre de messages
  - Voir les tarifs sur [twilio.com/pricing](https://www.twilio.com/pricing)

## Alternatives

Si vous préférez d'autres services :
- **MessageBird** : [messagebird.com](https://www.messagebird.com/)
- **Vonage** : [vonage.com](https://www.vonage.com/)
- **Sinch** : [sinch.com](https://sinch.com/)



