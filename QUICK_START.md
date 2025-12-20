# 🚀 Quick Start - Shadow Invest v2.0

## ✅ Installation Terminée

Toutes les dépendances sont maintenant installées :
- ✅ `react-native-maps@1.20.1`
- ✅ `expo-location@19.0.8`
- ✅ `expo-notifications@0.32.15`

## 🎯 Démarrer l'Application

### Option 1 : iOS Simulator
```bash
npx expo start --ios
```

### Option 2 : Android Emulator
```bash
npx expo start --android
```

### Option 3 : Scan QR Code (Appareil Réel)
```bash
npx expo start
```
Puis scannez le QR code avec :
- **iOS** : Camera app
- **Android** : Expo Go app

## 📱 Tester Shadow Invest

### 1. Créer Votre Première Règle

1. Ouvrez l'app
2. Allez dans l'onglet **"Investir"** 📈
3. Trouvez la carte **"Shadow Invest"**
4. Cliquez sur **"Gérer les règles"** ⚙️
5. Cliquez sur **"Nouvelle Règle"** ➕

### 2. Types de Règles à Essayer

#### 🪙 Petites Monnaies (Le plus simple)
```
1. Choisir "Petites Monnaies"
2. Seuil : 1000 FCFA
3. Nom : "Arrondir mes achats"
4. Enregistrer

→ À chaque transaction, la monnaie sera investie
Exemple : 1234 FCFA → 234 FCFA investis
```

#### 📍 Localisation (Votre demande principale)
```
1. Choisir "Localisation"
2. Cliquer "Choisir sur la carte" 🗺️
3. Toucher la carte pour sélectionner un lieu
4. Entrer un nom : "Mon Bureau"
5. Choisir le mode (petites monnaies ou montant fixe)
6. Enregistrer

→ Rayon de 200m automatiquement appliqué
→ Notification quand vous entrez dans la zone
```

#### 💰 Grosses Sommes
```
1. Choisir "Grosses Sommes"
2. Montant minimum : 50000 FCFA
3. Montant à investir : 5000 FCFA
4. Nom : "10% de mon salaire"
5. Enregistrer

→ Quand vous recevez ≥ 50k, investit 5k automatiquement
```

#### 🌤️ Climat (Amusant!)
```
1. Choisir "Climat"
2. Condition : "Pluie" ou "Chaud > 30°C"
3. Mode : petites monnaies ou montant fixe
4. Nom : "Jours de pluie"
5. Enregistrer

→ Investit selon la météo
```

## 🎨 Interface

### Carte Shadow Invest
- **Stats** : Règles actives / Déclenchements / Total investi
- **Toggle** : Activer/désactiver tout le système
- **Boutons** :
  - "Gérer les règles" → Ouvre le gestionnaire
  - "Investir" → Investissement manuel

### Gestionnaire de Règles
- **Liste** : Toutes vos règles avec stats
- **Actions par règle** :
  - Toggle : Activer/désactiver
  - Modifier : Changer la configuration
  - Supprimer : Retirer la règle

## 🐛 Dépannage Rapide

### Erreur "Unable to resolve react-native-maps"
```bash
# Réinstaller
npx expo install react-native-maps

# Nettoyer le cache
npx expo start -c
```

### Maps ne s'affiche pas
```bash
# Rebuild natif
npx expo prebuild --clean
npx expo run:ios  # ou run:android
```

### Localisation ne fonctionne pas
1. Vérifiez les permissions dans Réglages > Finpay
2. Sur simulateur iOS : Debug > Location > Custom Location
3. Testez sur appareil réel pour meilleure précision

### Notifications ne s'affichent pas
1. Accordez les permissions de notification
2. Testez sur appareil réel (simulateur = limité)
3. Vérifiez que Shadow Invest est activé

## 📊 Test Rapide de Fonctionnalité

### Checklist
- [ ] App démarre sans erreur
- [ ] Onglet "Investir" s'affiche
- [ ] Carte Shadow Invest visible
- [ ] "Gérer les règles" ouvre le gestionnaire
- [ ] "Nouvelle Règle" affiche les 4 types
- [ ] Création d'une règle fonctionne
- [ ] Règle apparaît dans la liste
- [ ] Toggle de règle fonctionne
- [ ] Sélection carte (règle localisation) fonctionne
- [ ] Statistiques se mettent à jour

## 🎯 Démonstration Rapide

### Scénario : "Mon premier Shadow Invest"

```bash
# 1. Démarrer l'app
npx expo start --ios

# 2. Dans l'app :
→ Aller à "Investir"
→ Shadow Invest > "Gérer les règles"
→ "Nouvelle Règle"
→ Choisir "Petites Monnaies"
→ Seuil : 1000
→ Nom : "Test"
→ Enregistrer

# 3. Vérifier
→ Retour à la liste
→ Voir votre règle "Test"
→ Stats : "1/1 actives"

# ✅ Succès!
```

## 📖 Documentation Complète

- **Guide Utilisateur** : [SHADOW_INVEST_README.md](./SHADOW_INVEST_README.md)
- **Installation Détaillée** : [INSTALLATION.md](./INSTALLATION.md)
- **Changelog** : [CHANGELOG_SHADOW_INVEST.md](./CHANGELOG_SHADOW_INVEST.md)

## 🆘 Besoin d'Aide?

1. Consultez [SHADOW_INVEST_README.md](./SHADOW_INVEST_README.md)
2. Vérifiez les logs : `npx expo start` (appuyez sur `j`)
3. Nettoyez le cache : `npx expo start -c`

## 🎉 C'est Parti!

Votre système Shadow Invest v2.0 est prêt. Profitez de l'investissement automatique intelligent! 🚀

---

**Note** : Pour la meilleure expérience, testez sur un **appareil réel** car :
- Géolocalisation plus précise
- Notifications push fonctionnent mieux
- Performances optimales
