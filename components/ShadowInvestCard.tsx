import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../contexts/DataContext';
import ShadowInvestRulesManager from './ShadowInvestRulesManager';
import type { ShadowInvestRule } from '../types/shadowInvest';

interface Props {
  // Card displays rules list and allows direct rule creation
}

export default function ShadowInvestCard({ }: Props) {
  const {
    shadowInvestEnabled,
    setShadowInvestEnabled,
    shadowInvestRules,
    updateShadowInvestRule,
    deleteShadowInvestRule,
  } = useData();

  const [showRulesManager, setShowRulesManager] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);

  // Count total rules
  const totalRulesCount = shadowInvestRules.length;

  const handleToggleRule = (ruleId: string, enabled: boolean) => {
    updateShadowInvestRule(ruleId, { enabled });
  };

  const handleEditRule = (ruleId: string) => {
    setEditingRuleId(ruleId);
    setShowRulesManager(true);
  };

  const handleDeleteRule = (rule: ShadowInvestRule) => {
    Alert.alert(
      'Supprimer la règle',
      `Voulez-vous vraiment supprimer "${rule.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteShadowInvestRule(rule.id),
        },
      ]
    );
  };

  const handleCloseRulesManager = () => {
    setShowRulesManager(false);
    setEditingRuleId(null);
  };

  return (
    <>
      <View style={styles.card}>
        {/* Header with toggle */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="flash" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.title}>Shadow Invest</Text>
          </View>
          <Switch
            value={shadowInvestEnabled}
            onValueChange={setShadowInvestEnabled}
            trackColor={{ false: '#D1D5DB', true: '#FF6B35' }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#D1D5DB"
          />
        </View>

        {/* Description */}
        <Text style={styles.description}>
          Investissez automatiquement selon vos règles personnalisées
        </Text>

        {/* Rules List */}
        {totalRulesCount > 0 && (
          <View style={styles.rulesList}>
            {shadowInvestRules.map((rule) => (
              <View key={rule.id} style={styles.ruleItem}>
                <View style={styles.ruleLeft}>
                  <View style={[styles.ruleIconContainer, !rule.enabled && styles.ruleIconDisabled]}>
                    <Ionicons name={getRuleIcon(rule.type)} size={20} color={rule.enabled ? '#FF6B35' : '#9CA3AF'} />
                  </View>
                  <View style={styles.ruleInfo}>
                    <Text style={[styles.ruleName, !rule.enabled && styles.ruleNameDisabled]}>
                      {rule.name}
                    </Text>
                    <View style={styles.ruleStatsRow}>
                      <Text style={styles.ruleType}>{getRuleTypeLabel(rule.type)}</Text>
                      {rule.triggerCount > 0 && (
                        <>
                          <Text style={styles.ruleStatDivider}>•</Text>
                          <Text style={styles.ruleStatText}>
                            {rule.triggerCount} déclen...
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>

                <View style={styles.ruleActions}>
                  <Switch
                    value={rule.enabled}
                    onValueChange={(enabled) => handleToggleRule(rule.id, enabled)}
                    trackColor={{ false: '#D1D5DB', true: '#FF6B35' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#D1D5DB"
                    style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
                  />
                  <TouchableOpacity onPress={() => handleEditRule(rule.id)} style={styles.ruleActionButton}>
                    <Ionicons name="create-outline" size={18} color="#6B7280" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteRule(rule)} style={styles.ruleActionButton}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowRulesManager(true)}
        >
          <Ionicons name="add-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Ajouter un Shadow</Text>
        </TouchableOpacity>

        {/* Empty State */}
        {totalRulesCount === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="add-circle-outline" size={32} color="#9CA3AF" />
            <Text style={styles.emptyStateTitle}>Aucune règle configurée</Text>
            <Text style={styles.emptyStateDescription}>
              Cliquez sur "Ajouter un Shadow" pour créer votre première règle
            </Text>
          </View>
        )}
      </View>

      {/* Rules Manager Modal */}
      <ShadowInvestRulesManager
        visible={showRulesManager}
        onClose={handleCloseRulesManager}
        editingRuleId={editingRuleId}
      />
    </>
  );
}

function getRuleIcon(ruleType: string): any {
  switch (ruleType) {
    case 'petites_monnaies':
      return 'cash-outline';
    case 'location':
      return 'location-outline';
    case 'grosses_sommes':
      return 'wallet-outline';
    case 'climate':
      return 'cloud-outline';
    default:
      return 'flash-outline';
  }
}

function getRuleTypeLabel(ruleType: string): string {
  switch (ruleType) {
    case 'petites_monnaies':
      return 'Petites Monnaies';
    case 'location':
      return 'Localisation';
    case 'grosses_sommes':
      return 'Grosses Sommes';
    case 'climate':
      return 'Climat';
    default:
      return 'Autre';
  }
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E1E2D',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 20,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  rulesList: {
    marginBottom: 16,
    gap: 12,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  ruleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  ruleIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleIconDisabled: {
    backgroundColor: '#F3F4F6',
  },
  ruleInfo: {
    flex: 1,
  },
  ruleName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E1E2D',
    marginBottom: 2,
  },
  ruleNameDisabled: {
    color: '#9CA3AF',
  },
  ruleType: {
    fontSize: 12,
    color: '#6B7280',
  },
  ruleStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ruleStatDivider: {
    fontSize: 12,
    color: '#D1D5DB',
  },
  ruleStatText: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
  },
  ruleActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ruleActionButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyStateDescription: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
});
