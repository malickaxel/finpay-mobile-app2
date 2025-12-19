/**
 * Service de géocodage pour obtenir le nom réel des lieux
 * Utilise Google Geocoding API pour convertir les coordonnées GPS en adresses
 */

const GOOGLE_GEOCODING_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""

interface GeocodingResult {
  placeName: string
  address: string
  locationType: string
}

/**
 * Convertit les coordonnées GPS en nom de lieu réel
 * @param latitude Latitude
 * @param longitude Longitude
 * @returns Nom du lieu et type de localisation
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<GeocodingResult> {
  // Si une clé API Google est configurée, utiliser le service réel
  if (GOOGLE_GEOCODING_API_KEY) {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_GEOCODING_API_KEY}&language=fr`
      )
      const data = await response.json()

      if (data.status === "OK" && data.results.length > 0) {
        const result = data.results[0]
        const placeName = result.formatted_address || result.address_components[0]?.long_name || "Lieu inconnu"
        
        // Déterminer le type de lieu à partir des types retournés par Google
        const types = result.types || []
        let locationType = "Autre"
        
        if (types.includes("restaurant") || types.includes("food") || types.includes("cafe")) {
          locationType = "Restaurant"
        } else if (types.includes("supermarket") || types.includes("store") || types.includes("shopping_mall")) {
          locationType = "Supermarket"
        } else if (types.includes("shopping") || types.includes("clothing_store")) {
          locationType = "Shopping"
        } else if (types.includes("transit_station") || types.includes("bus_station") || types.includes("subway_station")) {
          locationType = "Transport"
        }

        return {
          placeName,
          address: result.formatted_address || placeName,
          locationType,
        }
      }
    } catch (error) {
      console.error("Erreur Google Geocoding API:", error)
    }
  }

  // Mode simulation si pas de clé API ou en cas d'erreur
  return simulateGeocoding(latitude, longitude)
}

/**
 * Simulation du géocodage (pour le développement)
 * Génère des noms de lieux réalistes basés sur les coordonnées
 */
function simulateGeocoding(latitude: number, longitude: number): GeocodingResult {
  // Simulation basée sur les coordonnées pour générer des noms cohérents
  const seed = Math.floor((latitude + longitude) * 1000) % 100
  
  const restaurants = [
    "Restaurant Le Gourmet",
    "Café Central",
    "Brasserie du Centre",
    "Restaurant Chez Marie",
    "Fast Food Express",
  ]
  
  const supermarkets = [
    "Supermarché Carrefour",
    "Marché Central",
    "Super U",
    "Monoprix",
    "Supermarché Proximité",
  ]
  
  const shopping = [
    "Centre Commercial",
    "Galerie Marchande",
    "Boutique Fashion",
    "Shopping Mall",
    "Zone Commerciale",
  ]
  
  const transport = [
    "Gare Centrale",
    "Station de Métro",
    "Arrêt de Bus",
    "Terminal Transport",
    "Gare Routière",
  ]

  const locationTypes = [
    { name: "Restaurant", probability: 0.3, places: restaurants },
    { name: "Supermarket", probability: 0.25, places: supermarkets },
    { name: "Shopping", probability: 0.25, places: shopping },
    { name: "Transport", probability: 0.1, places: transport },
    { name: "Autre", probability: 0.1, places: ["Lieu public", "Zone urbaine", "Quartier résidentiel"] },
  ]

  let cumulative = 0
  for (const type of locationTypes) {
    cumulative += type.probability
    if ((seed / 100) <= cumulative) {
      const places = type.places
      const placeIndex = seed % places.length
      return {
        placeName: places[placeIndex],
        address: `${places[placeIndex]}, ${Math.abs(latitude).toFixed(4)}°N, ${Math.abs(longitude).toFixed(4)}°E`,
        locationType: type.name,
      }
    }
  }

  return {
    placeName: "Lieu public",
    address: `${Math.abs(latitude).toFixed(4)}°N, ${Math.abs(longitude).toFixed(4)}°E`,
    locationType: "Autre",
  }
}

