# 🔐 Persistence de l'Authentification

## Problème Résolu

Avant, à chaque reload de l'application, vous reveniez sur l'écran de connexion même après vous être déjà connecté.

## Solution Implémentée

### 1. Sauvegarde de l'État dans AsyncStorage

L'application sauvegarde maintenant deux états dans le stockage local :

```typescript
'@finpay:auth_state' → 'true' si authentifié
'@finpay:onboarding_completed' → 'true' si onboarding terminé
```

### 2. Chargement au Démarrage

Au lancement de l'app ([App.tsx](App.tsx:123-141)) :
- Charge l'état d'authentification depuis AsyncStorage
- Affiche un loader pendant le chargement
- Redirige automatiquement vers l'écran approprié

### 3. Sauvegarde Automatique

Quand vous complétez l'authentification ou l'onboarding :
- L'état est automatiquement sauvegardé
- La prochaine fois, vous arrivez directement sur l'app

## Comment Ça Marche

### Flux Normal

```
1. Lancement de l'app
   ↓
2. Vérification AsyncStorage
   ↓
3a. Si auth_state = 'true' ET onboarding = 'true'
    → Afficher directement l'app principale

3b. Si auth_state = 'true' ET onboarding = 'false'
    → Afficher l'écran d'onboarding

3c. Si auth_state = 'false'
    → Afficher l'écran de connexion
```

### Premier Lancement

```
1. PhoneInputScreen
   ↓
2. OTPScreen
   ↓
3. NameInputScreen
   ↓ (sauvegarde auth_state = 'true')
4. OnboardingScreen
   ↓ (sauvegarde onboarding = 'true')
5. MainApp
```

### Lancements Suivants

```
1. App démarre
   ↓
2. Charge AsyncStorage
   ↓
3. auth_state = 'true' ✅
   onboarding = 'true' ✅
   ↓
4. MainApp directement! 🎉
```

## Bouton de Bypass (Développement Uniquement)

Sur l'écran de connexion, un bouton orange **"🚀 DEV: Bypass Auth"** apparaît **uniquement en mode développement**.

### Utilisation

1. Lancez l'app
2. Sur l'écran de connexion, cliquez sur **"🚀 DEV: Bypass Auth"**
3. L'app recharge automatiquement
4. Vous arrivez directement sur l'écran principal

### Comment ça marche

```typescript
// PhoneInputScreen.tsx
const handleDevSkipAuth = async () => {
  await AsyncStorage.setItem('@finpay:auth_state', 'true')
  await AsyncStorage.setItem('@finpay:onboarding_completed', 'true')
  DevSettings.reload() // Recharge l'app
}
```

Le bouton est visible uniquement si `__DEV__ === true` :

```typescript
{__DEV__ && (
  <TouchableOpacity onPress={handleDevSkipAuth}>
    <Text>🚀 DEV: Bypass Auth</Text>
  </TouchableOpacity>
)}
```

## Reset de l'Authentification

### Option 1 : Supprimer les Données

Dans React Native Debugger Console :

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.removeItem('@finpay:auth_state');
AsyncStorage.removeItem('@finpay:onboarding_completed');

// Puis recharger
require('react-native').DevSettings.reload();
```

### Option 2 : Tout Supprimer

```javascript
AsyncStorage.clear(); // Attention : supprime TOUT
```

### Option 3 : Via Expo Go

1. Secouez le téléphone
2. "Reload"

## Structure du Code

### Fichiers Modifiés

1. **[App.tsx](App.tsx)**
   - Ajout de `useEffect` pour charger l'état au démarrage
   - Fonction `loadAuthState()` pour lire AsyncStorage
   - Fonctions `handleAuthComplete()` et `handleOnboardingComplete()` pour sauvegarder
   - Loader pendant le chargement initial

2. **[screens/auth/PhoneInputScreen.tsx](screens/auth/PhoneInputScreen.tsx)**
   - Ajout du bouton de bypass (dev only)
   - Fonction `handleDevSkipAuth()`

### Clés de Stockage

```typescript
const AUTH_STORAGE_KEY = '@finpay:auth_state'
const ONBOARDING_STORAGE_KEY = '@finpay:onboarding_completed'
```

## Sécurité

### En Production

- Le bouton de bypass est **invisible** en production (`__DEV__ === false`)
- Les données sont stockées localement dans AsyncStorage (non partagées)
- Pas de données sensibles (pas de mots de passe, juste des flags)

### Recommandations

Pour la production, envisagez d'ajouter :
- Un token d'authentification sécurisé
- Une expiration de session
- Une vérification serveur

## Test

### Scénario 1 : Premier Utilisateur

```bash
1. Lancez l'app (npx expo start)
2. Écran de connexion s'affiche
3. Cliquez "🚀 DEV: Bypass Auth"
4. App recharge
5. ✅ Écran principal s'affiche
```

### Scénario 2 : Reload

```bash
1. Dans l'app principale
2. Appuyez sur "R" dans le terminal (reload)
3. ✅ Écran principal s'affiche directement (pas de connexion!)
```

### Scénario 3 : Reset

```bash
1. Console: AsyncStorage.clear()
2. Reload
3. ✅ Écran de connexion s'affiche
```

## Dépannage

### Problème : Toujours sur l'écran de connexion

**Solution** :
```javascript
// Vérifiez que les valeurs sont bien sauvegardées
AsyncStorage.getItem('@finpay:auth_state').then(v => console.log('Auth:', v))
AsyncStorage.getItem('@finpay:onboarding_completed').then(v => console.log('Onboarding:', v))
```

### Problème : Bouton bypass ne marche pas

**Vérifications** :
1. Êtes-vous en mode dev? (`__DEV__` doit être `true`)
2. Vérifiez la console pour les erreurs
3. Le reload automatique a-t-il fonctionné?

### Problème : Loader infini

Si le loader ne disparaît jamais, vérifiez :
```typescript
// App.tsx - la fonction doit toujours appeler setIsLoading(false)
finally {
  setIsLoading(false) // ← Crucial!
}
```

## Avantages

✅ **Meilleure UX** : Pas besoin de se reconnecter à chaque fois
✅ **Développement Rapide** : Bouton bypass pour les tests
✅ **Performance** : Chargement instantané après le premier lancement
✅ **Sécurisé** : Pas de données sensibles stockées

## Prochaines Améliorations Possibles

- [ ] Token JWT avec expiration
- [ ] Biométrie (Face ID / Touch ID)
- [ ] Déconnexion automatique après inactivité
- [ ] Session multi-devices
- [ ] Paramètres de sécurité

---

**Version :** 1.0
**Date :** Décembre 2025
**Status :** ✅ Fonctionnel
