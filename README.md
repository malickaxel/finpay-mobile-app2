# FinPay - Application Mobile de Gestion Financière

FinPay est une application mobile React Native complète pour la gestion financière personnelle, l'éducation financière et l'investissement, alimentée par l'intelligence artificielle (Fyn).

## 🚀 Fonctionnalités

### Authentification
- Connexion par numéro de téléphone
- Vérification OTP (One-Time Password)
- Saisie du nom complet

### Onboarding
- Présentation de l'assistant IA Fyn
- Introduction aux fonctionnalités principales

### Écrans Principaux
1. **Accueil (Home)** - Dashboard avec solde Mobile Money, actions rapides et transactions récentes
2. **Chatbot** - Conversation avec Fyn pour conseils financiers personnalisés
3. **Budget** - Visualisation graphique des dépenses mensuelles et suivi par catégories
4. **Investir** - Options d'investissement (bourse, FCP, crypto) et Shadow Invest
5. **Badges** - Gamification avec badges à débloquer et défis d'épargne

## 📦 Installation

### Prérequis
- Node.js (v14 ou supérieur)
- npm ou yarn
- Expo CLI (`npm install -g expo-cli`)
- Simulateur iOS (Xcode) ou Android (Android Studio) OU l'app Expo Go sur votre téléphone

### Étapes d'installation

1. **Téléchargez le projet**

2. **Installez les dépendances**
```bash
npm install
# ou
yarn install
```

3. **Lancez l'application**
```bash
npx expo start
```

4. **Testez l'application**
- Scannez le QR code avec l'app Expo Go (iOS/Android)
- Appuyez sur "i" pour ouvrir sur iOS Simulator
- Appuyez sur "a" pour ouvrir sur Android Emulator

## 🎨 Design

L'application utilise un design moderne avec :
- **Couleur principale** : Orange (#FF6B35) - Couleur d'accent et mascotte
- **Couleur secondaire** : Bleu marine foncé (#1E1E2D) - Éléments principaux
- **Couleur tertiaire** : Gris clair (#F5F5F7) - Arrière-plans
- **Police** : SF Pro Display (iOS) / Roboto (Android)

## 🛠 Technologies

- **React Native** - Framework mobile
- **Expo** - Plateforme de développement
- **React Navigation** - Navigation entre écrans
- **React Native Chart Kit** - Graphiques de budget
- **TypeScript** - Typage statique
- **Expo Vector Icons** - Icônes

## 📱 Structure du projet

```
finpay-mobile/
├── screens/
│   ├── auth/
│   │   ├── PhoneInputScreen.tsx
│   │   ├── OTPScreen.tsx
│   │   └── NameInputScreen.tsx
│   ├── onboarding/
│   │   └── OnboardingScreen.tsx
│   └── main/
│       ├── HomeScreen.tsx
│       ├── ChatbotScreen.tsx
│       ├── BudgetScreen.tsx
│       ├── InvestScreen.tsx
│       └── BadgesScreen.tsx
├── App.tsx
├── package.json
└── app.json
```

## 🔄 Prochaines étapes

Pour transformer cette application en version production :

1. **Backend API** - Créer des API pour l'authentification, les transactions Mobile Money, et l'IA
2. **Base de données** - Intégrer Supabase ou Firebase pour le stockage des données
3. **Intégration Mobile Money** - Connecter les API des opérateurs (Orange Money, Moov Money, etc.)
4. **IA Fyn** - Intégrer un modèle d'IA pour les conversations et conseils financiers
5. **Notifications push** - Implémenter les notifications pour les alertes de budget
6. **Tests** - Ajouter des tests unitaires et d'intégration
7. **Déploiement** - Publier sur Apple App Store et Google Play Store

## 📄 Licence

Ce projet est un prototype éducatif.
