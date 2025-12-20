# 🛠️ Raccourcis de Développement

## Bypass l'Authentification

Pour éviter de passer par l'écran de connexion à chaque reload pendant le développement :

### Option 1 : Dans le Code (Temporaire)

Ajoutez ceci dans `App.tsx` juste avant le `return` de `loadAuthState()` :

```typescript
const loadAuthState = async () => {
  try {
    // DEV ONLY - Bypass auth
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true')
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
    setIsAuthenticated(true)
    setHasCompletedOnboarding(true)
    setIsLoading(false)
    return
    // END DEV ONLY

    const [authState, onboardingState] = await Promise.all([
      AsyncStorage.getItem(AUTH_STORAGE_KEY),
      AsyncStorage.getItem(ONBOARDING_STORAGE_KEY),
    ])
    // ...
  }
}
```

**N'oubliez pas de retirer ce code avant la production!**

### Option 2 : Via Console React Native Debugger

1. Ouvrez React Native Debugger
2. Dans la console, exécutez :

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.setItem('@finpay:auth_state', 'true');
AsyncStorage.setItem('@finpay:onboarding_completed', 'true');
```

3. Rechargez l'app

### Option 3 : Créer un Bouton de Dev (Recommandé)

Créez un fichier `DevTools.tsx` :

```typescript
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DevSkipAuth() {
  const skipAuth = async () => {
    await AsyncStorage.setItem('@finpay:auth_state', 'true');
    await AsyncStorage.setItem('@finpay:onboarding_completed', 'true');
    // Recharger l'app
    require('react-native').DevSettings.reload();
  };

  return (
    <TouchableOpacity style={styles.button} onPress={skipAuth}>
      <Text style={styles.text}>DEV: Skip Auth</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#FF6B35',
    padding: 10,
    borderRadius: 5,
    zIndex: 9999,
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
  },
});
```

Puis dans `PhoneInputScreen.tsx`, ajoutez :

```typescript
import DevSkipAuth from '../../DevTools';

// Dans le render:
{__DEV__ && <DevSkipAuth />}
```

### Option 4 : Reset l'Authentification

Pour revenir à l'écran de connexion :

```javascript
AsyncStorage.removeItem('@finpay:auth_state');
AsyncStorage.removeItem('@finpay:onboarding_completed');
// Puis recharger
```

## Autres Raccourcis Utiles

### Vider Tout le Storage

```javascript
AsyncStorage.clear();
```

### Voir Toutes les Clés Stockées

```javascript
AsyncStorage.getAllKeys().then(keys => console.log(keys));
```

### Voir une Valeur Spécifique

```javascript
AsyncStorage.getItem('@finpay:shadowInvestRules').then(data =>
  console.log(JSON.parse(data))
);
```

### Créer des Règles Shadow Invest de Test

```javascript
const testRules = [
  {
    id: '1',
    name: 'Test Petites Monnaies',
    type: 'petites_monnaies',
    enabled: true,
    createdAt: new Date().toISOString(),
    triggerCount: 5,
    config: { threshold: 1000 }
  },
  {
    id: '2',
    name: 'Test Localisation',
    type: 'location',
    enabled: true,
    createdAt: new Date().toISOString(),
    triggerCount: 2,
    config: {
      latitude: 14.6937,
      longitude: -17.4441,
      radius: 200,
      placeName: 'Dakar Centre',
      investmentMode: 'fixed_amount',
      fixedAmount: 500
    }
  }
];

AsyncStorage.setItem(
  '@finpay:shadowInvestRules',
  JSON.stringify(testRules)
);
```

## Mode Debug

### Afficher les Logs AsyncStorage

Dans `App.tsx`, ajoutez :

```typescript
useEffect(() => {
  if (__DEV__) {
    AsyncStorage.getAllKeys().then(keys => {
      console.log('📦 All Storage Keys:', keys);
      keys.forEach(key => {
        AsyncStorage.getItem(key).then(value => {
          console.log(`  ${key}:`, value);
        });
      });
    });
  }
}, []);
```

### Simuler la Position GPS

Sur iOS Simulator :
```
Debug > Location > Custom Location
Latitude: 14.6937
Longitude: -17.4441
```

Sur Android Emulator :
```
... > Location >
Latitude: 14.6937
Longitude: -17.4441
```

## Variables d'Environnement

Pour désactiver certaines fonctionnalités en dev :

```typescript
const ENABLE_LOCATION_TRACKING = !__DEV__;
const ENABLE_WEATHER_API = !__DEV__;
const ENABLE_PUSH_NOTIFICATIONS = !__DEV__;
```

---

**⚠️ IMPORTANT :** Ne commitez jamais ces raccourcis de dev dans la branche production!
