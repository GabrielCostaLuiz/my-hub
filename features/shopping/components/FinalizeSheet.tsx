// ─── Finalize Sheet ─────────────────────────────────────────────
// Confirmation bottom sheet for finalizing a purchase.

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '@/core/components/BottomSheet';
import { AppTextInput } from '@/core/components/TextInput';
import { colors, fontSize, spacing } from '@/core/theme/theme';
import type { ShoppingListItem } from '../types/shopping.types';

interface FinalizeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  items: ShoppingListItem[];
  onConfirm: (notes?: string) => void;
}

export function FinalizeSheet({ isOpen, onClose, items, onConfirm }: FinalizeSheetProps) {
  const [notes, setNotes] = useState('');

  const checked = items.filter(i => i.checked === 1);
  const unchecked = items.filter(i => i.checked !== 1);
  const total = checked.reduce(
    (sum, i) => sum + ((i.actualPrice ?? i.referencePrice ?? 0) * i.quantity),
    0
  );

  const handleConfirm = () => {
    onConfirm(notes.trim() || undefined);
    setNotes('');
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Finalizar Compra">
      {/* Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={styles.summaryLabel}>Comprados</Text>
            <Text style={styles.summaryValue}>{checked.length}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
            <Text style={styles.summaryLabel}>Não comprados</Text>
            <Text style={styles.summaryValue}>{unchecked.length}</Text>
          </View>
        </View>
      </View>

      {/* Total */}
      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>TOTAL A PAGAR</Text>
        <Text style={styles.totalValue}>R$ {total.toFixed(2)}</Text>
      </View>

      {/* Notes */}
      <AppTextInput
        label="Observações (opcional)"
        placeholder="Ex: Comprei no Assaí"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      {/* Warning */}
      <View style={styles.warningRow}>
        <Ionicons name="alert-circle" size={16} color={colors.warning} />
        <Text style={styles.warningText}>
          Esta ação é irreversível. A lista ficará somente leitura.
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.buttons}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.7}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.8}>
          <Text style={styles.confirmText}>Finalizar</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: colors.bgSecondary,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  summaryValue: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  totalSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  totalLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.shop,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.warningBg,
    borderRadius: 8,
  },
  warningText: {
    fontSize: fontSize.xs,
    color: colors.warning,
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.bgSecondary,
  },
  cancelText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.shop,
  },
  confirmText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: '#FFF',
  },
});
