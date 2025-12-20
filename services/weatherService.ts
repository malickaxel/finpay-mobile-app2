/**
 * Weather Service
 * Fetches weather data for climate-based Shadow Invest rules
 */

export interface WeatherData {
  temperature: number; // in Celsius
  isRaining: boolean;
  description: string;
  humidity: number;
  windSpeed: number;
}

// Open-Meteo API (Free, No API Key required)
const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Get weather data for a specific location using Open-Meteo
 */
export async function getWeatherData(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  try {
    const url = `${OPEN_METEO_BASE_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();
    const current = data.current;

    // Interpret WMO Weather Code
    const weatherCode = current.weather_code;
    const { isRaining, description } = getWeatherConditionFromCode(weatherCode);

    return {
      temperature: Math.round(current.temperature_2m),
      isRaining,
      description,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    // Return simulated data as fallback
    return getSimulatedWeatherData();
  }
}

/**
 * Map WMO Weather Codes to description and rain status
 * https://open-meteo.com/en/docs
 */
function getWeatherConditionFromCode(code: number): { isRaining: boolean; description: string } {
  // Codes matching rain/drizzle/thunderstorm
  // 51-67: Drizzle & Rain
  // 80-82: Showers
  // 95-99: Thunderstorm
  const isRaining = (code >= 51 && code <= 67) || (code >= 80 && code <= 99);

  let description = 'Inconnu';

  switch (code) {
    case 0: description = 'Ciel dégagé'; break;
    case 1: description = 'Principalement dégagé'; break;
    case 2: description = 'Partiellement nuageux'; break;
    case 3: description = 'Couvert'; break;
    case 45: case 48: description = 'Brouillard'; break;
    case 51: case 53: case 55: description = 'Bruine'; break;
    case 56: case 57: description = 'Bruine verglaçante'; break;
    case 61: case 63: case 65: description = 'Pluie'; break;
    case 66: case 67: description = 'Pluie verglaçante'; break;
    case 71: case 73: case 75: description = 'Chute de neige'; break;
    case 77: description = 'Grains de neige'; break;
    case 80: case 81: case 82: description = 'Averses de pluie'; break;
    case 85: case 86: description = 'Averses de neige'; break;
    case 95: description = 'Orage'; break;
    case 96: case 99: description = 'Orage avec grêle'; break;
    default: description = 'Temps variable';
  }

  return { isRaining, description };
}

/**
 * Get simulated weather data for development/testing
 */
function getSimulatedWeatherData(): WeatherData {
  // Simulate varying weather conditions
  const scenarios: WeatherData[] = [
    {
      temperature: 32,
      isRaining: false,
      description: 'Ensoleillé et chaud',
      humidity: 65,
      windSpeed: 5,
    },
    {
      temperature: 18,
      isRaining: true,
      description: 'Pluie légère',
      humidity: 85,
      windSpeed: 15,
    },
    {
      temperature: 25,
      isRaining: false,
      description: 'Nuageux',
      humidity: 70,
      windSpeed: 10,
    },
    {
      temperature: 15,
      isRaining: false,
      description: 'Frais',
      humidity: 60,
      windSpeed: 8,
    },
  ];

  // Return a random scenario (in production, you'd use real data)
  return scenarios[Math.floor(Math.random() * scenarios.length)];
}

/**
 * Get weather description in French
 */
export function getWeatherDescription(weather: WeatherData): string {
  if (weather.isRaining) {
    return '🌧️ Il pleut';
  } else if (weather.temperature >= 31) {
    return `☀️ Très chaud (${weather.temperature}°C)`;
  } else if (weather.temperature <= 23) {
    return `❄️ Frais (${weather.temperature}°C)`;
  } else {
    return `⛅ ${weather.temperature}°C`;
  }
}

/**
 * Check if weather matches a condition
 */
export function matchesWeatherCondition(
  weather: WeatherData,
  condition: 'rain' | 'hot' | 'cold',
  temperatureThreshold?: number
): boolean {
  switch (condition) {
    case 'rain':
      return weather.isRaining;
    case 'hot':
      return temperatureThreshold !== undefined && weather.temperature >= temperatureThreshold;
    case 'cold':
      return temperatureThreshold !== undefined && weather.temperature <= temperatureThreshold;
    default:
      return false;
  }
}
