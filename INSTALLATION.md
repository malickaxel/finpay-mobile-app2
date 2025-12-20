# Installation et Configuration - Shadow Invest

## Dépendances à Installer

Pour utiliser toutes les fonctionnalités de Shadow Invest, vous devez installer les packages suivants :

### 1. React Native Maps

Pour la sélection de lieux sur carte :

```bash
npx expo install react-native-maps
```

### 2. Expo Location

Pour la géolocalisation (déjà installé normalement) :

```bash
npx expo install expo-location
```

### 3. Expo Notifications

Pour les notifications push (déjà installé normalement) :

```bash
npx expo install expo-notifications
```

## Configuration

### Permissions iOS (ios/Podfile)

Les permissions de localisation sont déjà configurées dans le projet, mais assurez-vous que ces lignes sont présentes dans votre `app.json` ou `app.config.js` :

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Permet à l'app de détecter votre position pour les règles Shadow Invest basées sur la localisation."
        }
      ]
    ],
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Shadow Invest utilise votre position pour déclencher des investissements automatiques selon vos lieux favoris.",
        "NSLocationAlwaysUsageDescription": "Shadow Invest peut surveiller votre position en arrière-plan pour vous notifier des opportunités d'investissement."
      }
    },
    "android": {
      "permissions": [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION"
      ]
    }
  }
}
```

### Configuration de l'API Météo (Optionnel)

Pour utiliser les règles climatiques avec des données réelles, créez un compte gratuit sur [OpenWeatherMap](https://openweathermap.org/api) et ajoutez votre clé API :

1. Créez un fichier `.env` à la racine du projet :
```env
EXPO_PUBLIC_OPENWEATHER_API_KEY=votre_clé_api_ici
```

2. Obtenez votre clé API :
   - Inscription sur https://openweathermap.org/
   - Allez dans "API keys"
   - Copiez votre clé

**Note :** Sans clé API, le système utilisera des données météo simulées pour le développement.

## Démarrage

```bash
# Installer toutes les dépendances
npm install

# Démarrer l'application
npx expo start

# Pour iOS
npx expo start --ios

# Pour Android
npx expo start --android
```

## Rebuild Natif (si nécessaire)

Si vous rencontrez des problèmes avec react-native-maps, vous devrez peut-être reconstruire l'app native :

### iOS
```bash
cd ios
pod install
cd ..
npx expo run:ios
```

### Android
```bash
npx expo run:android
```

## Problèmes Courants

### Maps ne s'affiche pas

**iOS:**
- Assurez-vous d'avoir exécuté `pod install` dans le dossier `ios/`
- Vérifiez que les permissions de localisation sont bien configurées

**Android:**
- Ajoutez votre clé API Google Maps dans `android/app/src/main/AndroidManifest.xml` :
```xml
<application>
  <meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="VOTRE_CLE_GOOGLE_MAPS"/>
</application>
```

Pour obtenir une clé Google Maps :
1. Allez sur https://console.cloud.google.com/
2. Créez un projet
3. Activez "Maps SDK for Android"
4. Créez une clé API

### Notifications ne fonctionnent pas

Assurez-vous que :
- Les permissions de notification sont accordées dans les paramètres de l'app
- Vous testez sur un appareil physique (les notifications ne fonctionnent pas toujours sur simulateur)

### Position non détectée

- Vérifiez que la localisation est activée sur votre appareil
- Accordez les permissions de localisation à l'app
- Sur simulateur iOS : Debug > Location > Custom Location

## Test des Fonctionnalités

### 1. Tester les Règles de Localisation

1. Créez une règle de type "Localisation"
2. Ouvrez le sélecteur de carte
3. Choisissez un lieu proche de vous
4. Activez la règle
5. Déplacez-vous vers ce lieu (ou simulez la position)
6. Vous devriez recevoir une notification

### 2. Tester les Autres Règles

- **Petites Monnaies** : Fonctionne lors de transactions
- **Grosses Sommes** : Se déclenche lors de réception d'argent
- **Climat** : Vérifiez toutes les 30 minutes selon la météo

## Architecture des Fichiers

```
finpay-mobile-app2/
├── components/
│   ├── ShadowInvestCard.tsx          # Carte Shadow Invest principale
│   ├── ShadowInvestRulesManager.tsx  # Gestionnaire de règles
│   └── LocationPicker.tsx             # Sélecteur de lieu sur carte
├── services/
│   ├── shadowInvestMonitor.ts        # Monitoring des règles
│   └── weatherService.ts             # Service météo
├── types/
│   └── shadowInvest.ts               # Types TypeScript
├── contexts/
│   └── DataContext.tsx               # Context React avec gestion des règles
└── screens/
    └── main/
        └── InvestScreen.tsx          # Écran principal d'investissement
```

## Prochaines Étapes

1. ✅ Installer les dépendances
2. ✅ Configurer les permissions
3. ✅ (Optionnel) Configurer l'API météo
4. ✅ Tester sur appareil physique
5. ✅ Créer vos premières règles Shadow Invest

## Support

Pour toute question ou problème :
- Consultez le [SHADOW_INVEST_README.md](./SHADOW_INVEST_README.md) pour la documentation complète
- Vérifiez les logs de l'app avec `npx expo start` (appuyez sur `j` pour ouvrir les logs)
- Vérifiez que toutes les dépendances sont installées avec `npm list`
