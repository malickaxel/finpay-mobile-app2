# Service de Géocodage

## Configuration Google Maps API

Pour utiliser le géocodage réel avec Google Maps, vous devez :

1. **Obtenir une clé API Google Maps**
   - Allez sur [Google Cloud Console](https://console.cloud.google.com/)
   - Créez un projet ou sélectionnez un projet existant
   - Activez l'API "Geocoding API"
   - Créez une clé API

2. **Configurer la clé API**
   - Créez un fichier `.env` à la racine du projet
   - Ajoutez : `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=votre_cle_api_ici`

3. **Mode simulation**
   - Si aucune clé API n'est configurée, le service utilise un mode simulation
   - Il génère des noms de lieux réalistes basés sur les coordonnées GPS
   - Les noms sont cohérents pour les mêmes coordonnées

## Fonctionnalités

- **Géocodage inversé** : Convertit les coordonnées GPS en nom de lieu réel
- **Détection de type** : Identifie automatiquement le type de lieu (Restaurant, Supermarket, Shopping, Transport)
- **Mode simulation** : Fonctionne sans clé API pour le développement

## Utilisation

```typescript
import { reverseGeocode } from './services/geocodingService'

const locationInfo = await reverseGeocode(latitude, longitude)
// Retourne : { placeName: "Restaurant Le Gourmet", locationType: "Restaurant", address: "..." }
```

