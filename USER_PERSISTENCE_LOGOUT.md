# 👤 Persistence Utilisateur & Déconnexion

## Problèmes Résolus

### 1. ❌ Nom d'utilisateur non sauvegardé
**Avant** : Le nom d'utilisateur disparaissait à chaque reload, affichant "Utilisateur" par défaut.

**Maintenant** : ✅ Le nom est sauvegardé dans AsyncStorage et restauré automatiquement.

### 2. ❌ Pas de bouton de déconnexion
**Avant** : Impossible de se déconnecter de l'application.

**Maintenant** : ✅ Menu utilisateur avec bouton de déconnexion accessible depuis le logo utilisateur.

## Modifications Implémentées

### 1. **Sauvegarde des Données Utilisateur**

#### Fichier Modifié : [contexts/UserContext.tsx](contexts/UserContext.tsx)

**Ajouté** :
- Sauvegarde automatique du nom et du téléphone dans AsyncStorage
- Chargement automatique au démarrage
- Fonction `logout()` pour se déconnecter

**Clés de Stockage** :
```typescript
'@finpay:user_name' → Nom complet de l'utilisateur
'@finpay:user_phone' → Numéro de téléphone
```

**Code** :
```typescript
const setUserName = async (name: string) => {
  await AsyncStorage.setItem('@finpay:user_name', name)
  setUserNameState(name)
}

const setPhoneNumber = async (phone: string) => {
  await AsyncStorage.setItem('@finpay:user_phone', phone)
  setPhoneNumberState(phone)
}
```

### 2. **Menu de Déconnexion**

#### Fichier Modifié : [screens/main/HomeScreen.tsx](screens/main/HomeScreen.tsx)

**Interface** :
- Logo utilisateur (en haut à gauche) devient cliquable
- Ouvre un menu modal élégant
- Affiche les infos utilisateur + bouton déconnexion

**Fonctionnement** :
1. Cliquez sur le logo utilisateur (cercle avec initiale)
2. Menu s'ouvre en overlay
3. Affiche nom + salutation
4. Bouton "Se déconnecter" en rouge
5. Confirmation avant déconnexion

## Flux de Données

### Première Connexion
```
1. PhoneInputScreen
   → Numéro saisi

2. OTPScreen
   → Code vérifié

3. NameInputScreen
   → Nom saisi
   ↓
   ✅ Sauvegarde automatique:
      - '@finpay:user_name' = "Prénom Nom"
      - '@finpay:user_phone' = "0123456789"
      - '@finpay:auth_state' = "true"
      - '@finpay:onboarding_completed' = "true"

4. MainApp
   → Nom affiché: "Bonne nuit, Prénom"
```

### Reload de l'App
```
1. App démarre
   ↓
2. UserContext charge AsyncStorage
   ✅ userName = "Prénom Nom"
   ✅ phoneNumber = "0123456789"
   ↓
3. HomeScreen affiche
   → "Bonne nuit, Prénom" ✅
   → Logo: "P" ✅
```

### Déconnexion
```
1. Clic sur logo utilisateur (P)
   ↓
2. Menu s'ouvre
   ↓
3. Clic "Se déconnecter"
   ↓
4. Alert de confirmation
   ↓
5. Si OK:
   ❌ Supprime:
      - '@finpay:auth_state'
      - '@finpay:onboarding_completed'
      - '@finpay:user_name'
      - '@finpay:user_phone'
   ↓
6. Reload automatique
   ↓
7. Écran de connexion s'affiche
```

## Interface Utilisateur

### Menu Utilisateur

**Apparence** :
```
┌─────────────────────────┐
│  [P] Prénom Nom        │ ← Header avec avatar
│      Bonne nuit        │
├─────────────────────────┤
│  [🚪] Se déconnecter → │ ← Bouton rouge
└─────────────────────────┘
```

**Couleurs** :
- Background overlay : noir semi-transparent (rgba(0,0,0,0.5))
- Menu : blanc (#FFFFFF)
- Avatar : noir (#1E1E2D)
- Bouton déconnexion : rouge (#EF4444)
- Background bouton : rouge clair (#FEE2E2)

**Animations** :
- Modal : fade in/out
- Fermeture : clic extérieur ou bouton X

## Code Important

### Fonction logout() dans UserContext

```typescript
const logout = async () => {
  try {
    // Supprimer toutes les données
    await AsyncStorage.multiRemove([
      '@finpay:auth_state',
      '@finpay:onboarding_completed',
      '@finpay:user_name',
      '@finpay:user_phone',
    ])

    // Réinitialiser l'état
    setUserNameState("")
    setPhoneNumberState("")

    // Recharger l'app
    if (__DEV__) {
      DevSettings.reload()
    }
  } catch (error) {
    console.error('Error during logout:', error)
  }
}
```

### Gestion du Menu dans HomeScreen

```typescript
const [showUserMenu, setShowUserMenu] = useState(false)

const handleLogout = () => {
  Alert.alert(
    "Déconnexion",
    "Êtes-vous sûr de vouloir vous déconnecter?",
    [
      {
        text: "Annuler",
        style: "cancel",
        onPress: () => setShowUserMenu(false)
      },
      {
        text: "Déconnecter",
        style: "destructive",
        onPress: async () => {
          setShowUserMenu(false)
          await logout()
        }
      }
    ]
  )
}
```

## Test Manuel

### Scénario 1 : Vérifier la Persistence du Nom

```bash
1. Lancez l'app
2. Bypass auth ou connectez-vous normalement
3. Entrez votre nom : "Jean Dupont"
4. Arrivez sur l'écran d'accueil
5. ✅ Vérifiez : "Bonne nuit, Jean" s'affiche
6. ✅ Vérifiez : Logo affiche "J"

7. Rechargez l'app (R dans terminal)
8. ✅ Vérifiez : "Bonne nuit, Jean" toujours affiché
9. ✅ Vérifiez : Logo toujours "J"

→ SUCCESS si le nom persiste! ✅
```

### Scénario 2 : Tester la Déconnexion

```bash
1. Dans l'app (connecté)
2. Cliquez sur le logo utilisateur (cercle en haut à gauche)
3. ✅ Menu s'ouvre avec nom et bouton rouge

4. Cliquez "Se déconnecter"
5. ✅ Alert de confirmation s'affiche

6. Cliquez "Annuler"
7. ✅ Menu se ferme, toujours connecté

8. Re-ouvrez le menu
9. Cliquez "Se déconnecter"
10. Cliquez "Déconnecter" dans l'alert

11. ✅ App recharge
12. ✅ Écran de connexion s'affiche

→ SUCCESS si déconnecté! ✅
```

### Scénario 3 : Vérifier le Stockage

Dans React Native Debugger Console :

```javascript
// Vérifier les données sauvegardées
AsyncStorage.getItem('@finpay:user_name').then(v => console.log('Nom:', v))
AsyncStorage.getItem('@finpay:user_phone').then(v => console.log('Tél:', v))

// Devrait afficher:
// Nom: "Jean Dupont"
// Tél: "0123456789"
```

## Fichiers Modifiés

### 1. contexts/UserContext.tsx
**Ajouts** :
- ✅ `useEffect` pour charger au démarrage
- ✅ `loadUserData()` - charge depuis AsyncStorage
- ✅ `setUserName()` - sauvegarde le nom
- ✅ `setPhoneNumber()` - sauvegarde le téléphone
- ✅ `logout()` - déconnexion complète

### 2. screens/main/HomeScreen.tsx
**Ajouts** :
- ✅ État `showUserMenu`
- ✅ Fonction `handleLogout()`
- ✅ Logo cliquable
- ✅ Modal menu utilisateur
- ✅ Styles pour le menu

## Avantages

✅ **Meilleure UX** : Le nom est toujours affiché correctement
✅ **Persistence** : Données conservées entre les sessions
✅ **Déconnexion** : Possibilité de changer de compte
✅ **Sécurité** : Confirmation avant déconnexion
✅ **Clean** : Suppression complète des données au logout

## Limitations Actuelles

⚠️ **Production** : Le reload ne fonctionne qu'en dev
→ En production, il faudrait une vraie navigation vers l'écran de connexion

⚠️ **Pas de token** : Pas d'authentification serveur
→ Pour une vraie app, ajouter JWT + validation serveur

⚠️ **Pas de profil** : Pas d'édition du nom/téléphone
→ Ajouter un écran "Mon Profil" pour modifier les infos

## Prochaines Améliorations

- [ ] Ajouter photo de profil
- [ ] Écran "Mon Profil" pour éditer les infos
- [ ] Authentification serveur avec JWT
- [ ] Gestion multi-comptes
- [ ] Biométrie (Face ID / Touch ID)

---

**Status** : ✅ Fonctionnel
**Version** : 1.0
**Date** : Décembre 2025
