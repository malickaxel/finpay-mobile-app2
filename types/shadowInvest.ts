// Shadow Invest Rule Types

export type ShadowInvestRuleType =
  | 'petites_monnaies'    // Small change from transactions
  | 'location'            // Location-based with map
  | 'grosses_sommes'      // Large amount received
  | 'climate';            // Weather/temperature based

export type WeatherCondition = 'rain' | 'hot' | 'cold';

export interface BaseRule {
  id: string;
  name: string;
  type: ShadowInvestRuleType;
  enabled: boolean;
  createdAt: string;
  lastTriggered?: string;
  triggerCount: number;
  executionMode: 'manual' | 'auto'; // 'manual' = reminder/notification, 'auto' = automatic investment
}

// Petites Monnaies Rule
// Invests small change after each transaction
export interface PetitesMonnaiRule extends BaseRule {
  type: 'petites_monnaies';
  config: {
    // Amount threshold to consider as "small change"
    // e.g., if threshold is 1000, then 1234 FCFA -> invest 234 FCFA
    threshold: number;
  };
}

// Location-based Rule
// Invests when user enters specific geographic area
export interface LocationRule extends BaseRule {
  type: 'location';
  config: {
    // Coordinates of the center point
    latitude: number;
    longitude: number;
    // Radius in meters (200m as specified)
    radius: number;
    // Place name for display
    placeName: string;
    // Investment behavior
    investmentMode: 'small_change' | 'fixed_amount';
    // Fixed amount if investmentMode is 'fixed_amount'
    fixedAmount?: number;
  };
}

// Grosses Sommes Rule
// Invests when receiving a large amount
export interface GrossesSommesRule extends BaseRule {
  type: 'grosses_sommes';
  config: {
    // Minimum amount to be considered a "large sum"
    minAmount: number;
    // Amount to invest when triggered
    investmentAmount: number;
  };
}

// Climate/Weather Rule
// Invests based on weather conditions
export interface ClimateRule extends BaseRule {
  type: 'climate';
  config: {
    // Weather trigger condition
    condition: WeatherCondition;
    // Temperature threshold for 'hot' or 'cold' conditions (in Celsius)
    temperatureThreshold?: number;
    // Investment behavior
    investmentMode: 'small_change' | 'fixed_amount';
    // Fixed amount if investmentMode is 'fixed_amount'
    fixedAmount?: number;
  };
}

// Union type for all rules
export type ShadowInvestRule =
  | PetitesMonnaiRule
  | LocationRule
  | GrossesSommesRule
  | ClimateRule;

// Shadow Invest Settings (updated)
export interface ShadowInvestSettings {
  enabled: boolean;
  rules: ShadowInvestRule[];
  // Notification cooldown in minutes to prevent spam
  notificationCooldownMinutes: number;
  // Last notification timestamp
  lastNotificationTime?: number;
}

// Rule trigger event
export interface RuleTriggerEvent {
  ruleId: string;
  ruleName: string;
  ruleType: ShadowInvestRuleType;
  timestamp: number;
  suggestedAmount?: number;
  context: Record<string, any>;
}

// Motivational messages for different rule types
export const MOTIVATIONAL_MESSAGES: Record<ShadowInvestRuleType, string[]> = {
  petites_monnaies: [
    "Les petites économies font les grandes fortunes! 💰",
    "Chaque centime compte! Investissez maintenant! 🎯",
    "Transformez votre monnaie en investissement! ✨",
    "Petite monnaie, grand impact! Investissez! 🚀",
  ],
  location: [
    "Vous êtes au bon endroit pour investir! 📍",
    "Opportunité d'investissement détectée à votre position! 🎯",
    "Investissez maintenant depuis cet endroit! 💫",
    "Votre localisation active un Shadow Invest! 🌟",
  ],
  grosses_sommes: [
    "Belle entrée d'argent! Pensez à investir! 💸",
    "Grande somme détectée! Investissez intelligemment! 🎁",
    "C'est le moment d'investir une partie! 🌟",
    "Profitez de cette somme pour investir! 💎",
  ],
  climate: [
    "La météo est parfaite pour investir! ☀️",
    "Investissez selon la météo du jour! 🌦️",
    "Conditions climatiques idéales pour Shadow Invest! 🌡️",
    "Le temps est propice à l'investissement! ⛅",
  ],
};

// Get persuasive notification message
export function getMotivationalMessage(rule: ShadowInvestRule, amount?: number, context?: Record<string, any>): string {
  const amountStr = amount ? `${amount.toLocaleString()} FCFA` : "un petit montant";

  if (rule.type === 'location') {
    const place = context?.placeName || rule.config.placeName || "cet endroit";
    return `📍 Vous vous retrouvez dans les environs de ${place}, pensez à quand même investir ${amountStr}, ce n'est pas grand chose mais cela peut vous faciliter bien plus tard 🚀`;
  }

  if (rule.type === 'climate') {
    const condition = rule.config.condition === 'rain' ? 'il pleut' : rule.config.condition === 'hot' ? 'il fait chaud' : 'il fait frais';
    return `🌦️ Comme ${condition} actuellement, c'est le moment idéal pour investir ${amountStr} et assurer votre futur 💸`;
  }

  if (rule.type === 'grosses_sommes') {
    return `💰 Quelle belle entrée d'argent ! Investir ${amountStr} maintenant est une décision intelligente pour votre patrimoine 💎`;
  }

  // Default / Petites Monnaies
  return `✨ Petite monnaie, grand impact ! Investir ${amountStr} régulièrement est la clé d'un patrimoine solide 📈`;
}
