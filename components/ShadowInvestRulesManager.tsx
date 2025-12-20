import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../contexts/DataContext';
import LocationPicker from './LocationPicker';
import {
  ShadowInvestRule,
  ShadowInvestRuleType,
  PetitesMonnaiRule,
  LocationRule,
  GrossesSommesRule,
  ClimateRule,
  WeatherCondition,
} from '../types/shadowInvest';

const RULE_TYPE_INFO: Record<
  ShadowInvestRuleType,
  { icon: string; title: string; description: string; color: string }
> = {
  petites_monnaies: {
    icon: 'cash-outline',
    title: 'Petites Monnaies',
    description: 'Investissez automatiquement la petite monnaie de vos transactions',
    color: '#FFD93D',
  },
  location: {
    icon: 'location-outline',
    title: 'Localisation',
    description: 'Investissez selon votre position géographique',
    color: '#FF6B35',
  },
  grosses_sommes: {
    icon: 'wallet-outline',
    title: 'Grosses Sommes',
    description: 'Investissez automatiquement quand vous recevez de fortes sommes',
    color: '#00D9C0',
  },
  climate: {
    icon: 'cloud-outline',
    title: 'Climat',
    description: 'Investissez selon la météo et la température',
    color: '#8B9FFF',
  },
};

interface Props {
  visible: boolean;
  onClose: () => void;
  editingRuleId?: string | null;
}

export default function ShadowInvestRulesManager({ visible, onClose, editingRuleId }: Props) {
  const {
    shadowInvestRules,
    shadowInvestEnabled,
    setShadowInvestEnabled,
    addShadowInvestRule,
    updateShadowInvestRule,
    deleteShadowInvestRule,
  } = useData();

  const [showTypeSelector, setShowTypeSelector] = useState(true);
  const [editingRule, setEditingRule] = useState<ShadowInvestRule | null>(null);
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const { logs } = useData();

  // Reset to type selector when modal opens OR load editing rule
  React.useEffect(() => {
    if (visible) {
      if (editingRuleId) {
        // Mode édition - charger la règle existante
        const ruleToEdit = shadowInvestRules.find((r) => r.id === editingRuleId);
        if (ruleToEdit) {
          setEditingRule(ruleToEdit);
          setShowTypeSelector(false);
          setShowRuleEditor(true);
        }
      } else {
        // Mode création - afficher le sélecteur de type
        setShowTypeSelector(true);
        setShowRuleEditor(false);
        setEditingRule(null);
      }
    }
  }, [visible, editingRuleId, shadowInvestRules]);

  const handleAddRule = (type: ShadowInvestRuleType) => {
    setShowTypeSelector(false);
    // Create a new rule with default values
    const newRule = createDefaultRule(type);
    setEditingRule(newRule);
    setShowRuleEditor(true);
  };

  const createDefaultRule = (type: ShadowInvestRuleType): ShadowInvestRule => {
    const baseRule = {
      id: Date.now().toString(),
      name: RULE_TYPE_INFO[type].title,
      enabled: true,
      createdAt: new Date().toISOString(),
      triggerCount: 0,
      executionMode: 'manual',
    };

    switch (type) {
      case 'petites_monnaies':
        return {
          ...baseRule,
          type: 'petites_monnaies',
          config: {
            threshold: 1000,
          },
        } as PetitesMonnaiRule;

      case 'location':
        return {
          ...baseRule,
          type: 'location',
          config: {
            latitude: 0,
            longitude: 0,
            radius: 200,
            placeName: 'Mon lieu',
            investmentMode: 'small_change',
          },
        } as LocationRule;

      case 'grosses_sommes':
        return {
          ...baseRule,
          type: 'grosses_sommes',
          config: {
            minAmount: 10000,
            investmentAmount: 1000,
          },
        } as GrossesSommesRule;

      case 'climate':
        return {
          ...baseRule,
          type: 'climate',
          config: {
            condition: 'rain',
            temperatureThreshold: 31, // Default for 'hot' in CI
            investmentMode: 'small_change',
          },
        } as ClimateRule;

      default:
        throw new Error('Unknown rule type');
    }
  };

  const handleSaveRule = () => {
    if (!editingRule) return;

    if (editingRule.id && shadowInvestRules.find((r) => r.id === editingRule.id)) {
      // Update existing rule
      updateShadowInvestRule(editingRule.id, editingRule);
    } else {
      // Add new rule
      addShadowInvestRule(editingRule);
    }

    setShowRuleEditor(false);
    setEditingRule(null);
    onClose(); // Close the entire manager modal after saving
  };

  // Removed: handleDeleteRule, handleEditRule, toggleRuleEnabled
  // Rules management is now done directly in ShadowInvestCard

  return (
    <>
      {/* Type Selector Modal - Opens directly */}
      <RuleTypeSelector
        visible={visible && showTypeSelector}
        onClose={onClose}
        onSelect={handleAddRule}
        onViewLogs={() => setShowLogs(true)}
      />

      {/* Rule Editor Modal */}
      {editingRule && (
        <RuleEditor
          visible={showRuleEditor}
          rule={editingRule}
          onClose={() => {
            setShowRuleEditor(false);
            setEditingRule(null);
            onClose();
          }}
          onSave={handleSaveRule}
          onChange={setEditingRule}
        />
      )}

      {/* Logs Modal */}
      <Modal visible={showLogs} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.logsContainer}>
            <View style={styles.typeSelectorHeader}>
              <Text style={styles.typeSelectorTitle}>Logs de Monitoring</Text>
              <TouchableOpacity onPress={() => setShowLogs(false)}>
                <Ionicons name="close" size={24} color="#1E1E2D" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.logsList}>
              {logs.length === 0 ? (
                <Text style={styles.emptyLogsText}>Aucun log pour le moment...</Text>
              ) : (
                logs.map((log, index) => (
                  <View key={index} style={styles.logItem}>
                    <Text style={styles.logText}>{log}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

// Rule Card Component
interface RuleCardProps {
  rule: ShadowInvestRule;
  onToggle: (enabled: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function RuleCard({ rule, onToggle, onEdit, onDelete }: RuleCardProps) {
  const info = RULE_TYPE_INFO[rule.type];

  return (
    <View style={[styles.ruleCard, { borderLeftColor: info.color }]}>
      <View style={styles.ruleCardHeader}>
        <View style={styles.ruleCardTitleRow}>
          <Ionicons name={info.icon as any} size={20} color={info.color} />
          <Text style={styles.ruleCardTitle}>{rule.name}</Text>
        </View>
        <Switch
          value={rule.enabled}
          onValueChange={onToggle}
          trackColor={{ false: '#D1D5DB', true: info.color }}
          thumbColor="#FFFFFF"
        />
      </View>

      <Text style={styles.ruleCardType}>{info.title}</Text>
      <Text style={styles.ruleCardDescription}>{getRuleConfigDescription(rule)}</Text>

      {rule.triggerCount > 0 && (
        <Text style={styles.ruleCardStats}>Déclenché {rule.triggerCount} fois</Text>
      )}

      <View style={styles.ruleCardActions}>
        <TouchableOpacity style={styles.ruleCardActionButton} onPress={onEdit}>
          <Ionicons name="create-outline" size={18} color="#6B7280" />
          <Text style={styles.ruleCardActionText}>Modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ruleCardActionButton} onPress={onDelete}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={[styles.ruleCardActionText, { color: '#EF4444' }]}>
            Supprimer
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function getRuleConfigDescription(rule: ShadowInvestRule): string {
  switch (rule.type) {
    case 'petites_monnaies':
      return `Seuil: ${rule.config.threshold} FCFA`;
    case 'location':
      return `${rule.config.placeName} (${rule.config.radius}m) - ${rule.config.investmentMode === 'small_change'
        ? 'Petites monnaies'
        : `${rule.config.fixedAmount} FCFA`
        }`;
    case 'grosses_sommes':
      return `Min: ${rule.config.minAmount} FCFA → Investir ${rule.config.investmentAmount} FCFA`;
    case 'climate':
      const condition =
        rule.config.condition === 'rain'
          ? 'Pluie'
          : rule.config.condition === 'hot'
            ? `Chaud (>${rule.config.temperatureThreshold}°C)`
            : `Froid (<${rule.config.temperatureThreshold}°C)`;
      return `${condition} - ${rule.config.investmentMode === 'small_change'
        ? 'Petites monnaies'
        : `${rule.config.fixedAmount} FCFA`
        }`;
    default:
      return '';
  }
}

// Rule Type Selector
interface RuleTypeSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: ShadowInvestRuleType) => void;
  onViewLogs: () => void;
}

function RuleTypeSelector({ visible, onClose, onSelect, onViewLogs }: RuleTypeSelectorProps) {
  const types: ShadowInvestRuleType[] = [
    'petites_monnaies',
    'location',
    'grosses_sommes',
    'climate',
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.typeSelectorContainer}>
          <View style={styles.typeSelectorHeader}>
            <Text style={styles.typeSelectorTitle}>Choisir un type de règle</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#1E1E2D" />
            </TouchableOpacity>
          </View>

          {/* <TouchableOpacity
            style={styles.logsButton}
            onPress={onViewLogs}
          >
            <Ionicons name="list-outline" size={20} color="#FF6B35" />
            <Text style={styles.logsButtonText}>Voir les logs de monitoring</Text>
          </TouchableOpacity> */}

          {types.map((type) => {
            const info = RULE_TYPE_INFO[type];
            return (
              <TouchableOpacity
                key={type}
                style={styles.typeOption}
                onPress={() => onSelect(type)}
              >
                <View style={[styles.typeIcon, { backgroundColor: `${info.color}20` }]}>
                  <Ionicons name={info.icon as any} size={28} color={info.color} />
                </View>
                <View style={styles.typeInfo}>
                  <Text style={styles.typeTitle}>{info.title}</Text>
                  <Text style={styles.typeDescription}>{info.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

// Rule Editor Component (simplified - will be expanded based on rule type)
interface RuleEditorProps {
  visible: boolean;
  rule: ShadowInvestRule;
  onClose: () => void;
  onSave: () => void;
  onChange: (rule: ShadowInvestRule) => void;
}

function RuleEditor({ visible, rule, onClose, onSave, onChange }: RuleEditorProps) {
  const info = RULE_TYPE_INFO[rule.type];
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  // No longer auto-opening modal, picker is inline

  const handleLocationSelect = (location: { latitude: number; longitude: number; placeName: string }) => {
    if (rule.type === 'location') {
      onChange({
        ...rule,
        name: location.placeName, // Use the place name as rule name
        config: {
          ...rule.config,
          latitude: location.latitude,
          longitude: location.longitude,
          placeName: location.placeName,
          radius: 200, // Fixed radius
        },
      });
    }
    setShowLocationPicker(false);
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="#1E1E2D" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{info.title}</Text>
            <TouchableOpacity onPress={onSave}>
              <Text style={styles.saveButton}>Enregistrer</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.editorContent}>
            {/* Name Input */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Nom de la règle</Text>
              <TextInput
                style={styles.formInput}
                value={rule.name}
                onChangeText={(name) => onChange({ ...rule, name })}
                placeholder="Ex: Mon Shadow Invest"
              />
            </View>

            {/* Rule-specific configuration */}
            {renderRuleSpecificConfig(rule, onChange)}

            {/* Execution Mode (Moved to bottom) */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Action au déclenchement</Text>
              <View style={styles.radioContainer}>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    rule.executionMode === 'manual' && styles.radioOptionActive,
                  ]}
                  onPress={() => onChange({ ...rule, executionMode: 'manual' })}
                >
                  <Text
                    style={[
                      styles.radioLabel,
                      rule.executionMode === 'manual' && styles.radioLabelActive,
                    ]}
                  >
                    Rappel (Proposition)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    rule.executionMode === 'auto' && styles.radioOptionActive,
                  ]}
                  onPress={() => onChange({ ...rule, executionMode: 'auto' })}
                >
                  <Text
                    style={[
                      styles.radioLabel,
                      rule.executionMode === 'auto' && styles.radioLabelActive,
                    ]}
                  >
                    Automatique
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.formHelp}>
                {rule.executionMode === 'manual'
                  ? "Vous recevrez une notification pour valider l'investissement."
                  : "L'investissement sera effectué dès que la règle sera déclenchée."}
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Location Picker Modal is no longer needed as it is inline */}
    </>
  );
}

function renderRuleSpecificConfig(
  rule: ShadowInvestRule,
  onChange: (rule: ShadowInvestRule) => void
) {
  switch (rule.type) {
    case 'petites_monnaies':
      return (
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Seuil (FCFA)</Text>
          <Text style={styles.formHelp}>
            Montant à partir duquel considérer comme petite monnaie
          </Text>
          <TextInput
            style={styles.formInput}
            value={rule.config.threshold.toString()}
            onChangeText={(value) =>
              onChange({
                ...rule,
                config: { ...rule.config, threshold: parseInt(value) || 0 },
              })
            }
            keyboardType="numeric"
            placeholder="1000"
          />
        </View>
      );

    case 'location':
      const locRule = rule as LocationRule;
      const handleLocationSelect = (location: { latitude: number; longitude: number; placeName: string }) => {
        onChange({
          ...locRule,
          config: {
            ...locRule.config,
            latitude: location.latitude,
            longitude: location.longitude,
            placeName: rule.name || location.placeName,
          },
        });
      };

      return (
        <>
          <View style={styles.formGroup}>
            <LocationPicker
              inline
              onSelect={handleLocationSelect}
              initialLocation={
                locRule.config.latitude !== 0 && locRule.config.longitude !== 0
                  ? { latitude: locRule.config.latitude, longitude: locRule.config.longitude }
                  : undefined
              }
              initialPlaceName={rule.name}
            />
            {locRule.config.latitude !== 0 && locRule.config.longitude !== 0 ? (
              <Text style={styles.coordsText}>
                Coordonnées: {locRule.config.latitude.toFixed(6)}, {locRule.config.longitude.toFixed(6)}
              </Text>
            ) : null}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Mode d'investissement</Text>
            <View style={styles.radioContainer}>
              <TouchableOpacity
                style={[
                  styles.radioOption,
                  locRule.config.investmentMode === 'small_change' && styles.radioOptionActive,
                ]}
                onPress={() =>
                  onChange({
                    ...locRule,
                    config: { ...locRule.config, investmentMode: 'small_change' },
                  })
                }
              >
                <Text
                  style={[
                    styles.radioLabel,
                    locRule.config.investmentMode === 'small_change' && styles.radioLabelActive,
                  ]}
                >
                  Petites monnaies
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.radioOption,
                  locRule.config.investmentMode === 'fixed_amount' && styles.radioOptionActive,
                ]}
                onPress={() =>
                  onChange({
                    ...locRule,
                    config: { ...locRule.config, investmentMode: 'fixed_amount' },
                  })
                }
              >
                <Text
                  style={[
                    styles.radioLabel,
                    locRule.config.investmentMode === 'fixed_amount' && styles.radioLabelActive,
                  ]}
                >
                  Montant fixe
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {locRule.config.investmentMode === 'fixed_amount' && (
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Montant à investir (FCFA)</Text>
              <TextInput
                style={styles.formInput}
                value={locRule.config.fixedAmount?.toString() || ''}
                onChangeText={(value) =>
                  onChange({
                    ...locRule,
                    config: { ...locRule.config, fixedAmount: parseInt(value) || 0 },
                  })
                }
                keyboardType="numeric"
                placeholder="500"
              />
            </View>
          )}
        </>
      );

    case 'grosses_sommes':
      return (
        <>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Montant minimum (FCFA)</Text>
            <Text style={styles.formHelp}>
              Montant à partir duquel considérer comme grosse somme
            </Text>
            <TextInput
              style={styles.formInput}
              value={rule.config.minAmount.toString()}
              onChangeText={(value) =>
                onChange({
                  ...rule,
                  config: { ...rule.config, minAmount: parseInt(value) || 0 },
                })
              }
              keyboardType="numeric"
              placeholder="10000"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Montant à investir (FCFA)</Text>
            <TextInput
              style={styles.formInput}
              value={rule.config.investmentAmount.toString()}
              onChangeText={(value) =>
                onChange({
                  ...rule,
                  config: { ...rule.config, investmentAmount: parseInt(value) || 0 },
                })
              }
              keyboardType="numeric"
              placeholder="1000"
            />
          </View>
        </>
      );

    case 'climate':
      return (
        <>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Condition météo</Text>
            <View style={styles.radioContainer}>
              {(['rain', 'hot', 'cold'] as WeatherCondition[]).map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[
                    styles.radioOption,
                    rule.config.condition === condition && styles.radioOptionActive,
                  ]}
                  onPress={() => {
                    let threshold = rule.config.temperatureThreshold;
                    if (condition === 'hot' && (!threshold || threshold < 25)) threshold = 31;
                    if (condition === 'cold' && (!threshold || threshold > 28)) threshold = 22;

                    onChange({
                      ...rule,
                      config: {
                        ...rule.config,
                        condition,
                        temperatureThreshold: threshold
                      },
                    })
                  }}
                >
                  <Text
                    style={[
                      styles.radioLabel,
                      rule.config.condition === condition && styles.radioLabelActive,
                    ]}
                  >
                    {condition === 'rain' ? '🌧️ Pluie' : condition === 'hot' ? '☀️ Chaud' : '❄️ Froid'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {rule.config.condition !== 'rain' && (
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Température seuil (°C)</Text>
              <TextInput
                style={styles.formInput}
                value={rule.config.temperatureThreshold?.toString() || ''}
                onChangeText={(value) =>
                  onChange({
                    ...rule,
                    config: { ...rule.config, temperatureThreshold: parseInt(value) || 0 },
                  })
                }
                keyboardType="numeric"
                placeholder="30"
              />
            </View>
          )}

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Mode d'investissement</Text>
            <View style={styles.radioContainer}>
              <TouchableOpacity
                style={[
                  styles.radioOption,
                  rule.config.investmentMode === 'small_change' && styles.radioOptionActive,
                ]}
                onPress={() =>
                  onChange({
                    ...rule,
                    config: { ...rule.config, investmentMode: 'small_change' },
                  })
                }
              >
                <Text
                  style={[
                    styles.radioLabel,
                    rule.config.investmentMode === 'small_change' && styles.radioLabelActive,
                  ]}
                >
                  Petites monnaies
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.radioOption,
                  rule.config.investmentMode === 'fixed_amount' && styles.radioOptionActive,
                ]}
                onPress={() =>
                  onChange({
                    ...rule,
                    config: { ...rule.config, investmentMode: 'fixed_amount' },
                  })
                }
              >
                <Text
                  style={[
                    styles.radioLabel,
                    rule.config.investmentMode === 'fixed_amount' && styles.radioLabelActive,
                  ]}
                >
                  Montant fixe
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {rule.config.investmentMode === 'fixed_amount' && (
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Montant à investir (FCFA)</Text>
              <TextInput
                style={styles.formInput}
                value={rule.config.fixedAmount?.toString() || ''}
                onChangeText={(value) =>
                  onChange({
                    ...rule,
                    config: { ...rule.config, fixedAmount: parseInt(value) || 0 },
                  })
                }
                keyboardType="numeric"
                placeholder="500"
              />
            </View>
          )}
        </>
      );

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E2D',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
  },
  ruleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  ruleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ruleCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  ruleCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E1E2D',
  },
  ruleCardType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ruleCardDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  ruleCardStats: {
    fontSize: 12,
    color: '#FF6B35',
    marginBottom: 12,
  },
  ruleCardActions: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  ruleCardActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ruleCardActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  typeSelectorContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  typeSelectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: 20,
  },
  typeSelectorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E2D',
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    marginBottom: 12,
  },
  typeIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  typeInfo: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E2D',
    marginBottom: 2,
  },
  typeDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  logsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    height: '80%',
  },
  logsList: {
    marginTop: 10,
  },
  logItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  logText: {
    fontSize: 12,
    color: '#4B5563',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  emptyLogsText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#9CA3AF',
  },
  logsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    justifyContent: 'center',
    gap: 8,
  },
  logsButtonText: {
    color: '#FF6B35',
    fontWeight: '600',
    fontSize: 14,
  },
  editorContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  formHelp: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1E1E2D',
  },
  radioContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  radioOption: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioOptionActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  radioLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  radioLabelActive: {
    color: '#FF6B35',
    fontWeight: '600',
  },
  coordsText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
  },
});
