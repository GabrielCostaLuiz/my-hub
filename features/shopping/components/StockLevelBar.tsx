// ─── Stock Level Bar ────────────────────────────────────────────
// Visual bar showing stock level for a product.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSize, spacing } from '@/core/theme/theme';
import { getStockLevel, type StockLevel } from '../types/shopping.types';

const LEVEL_COLORS: Record<StockLevel, string> = {
  ok: colors.stockOk,
  medium: colors.stockMedium,
  low: colors.stockLow,
  empty: colors.stockEmpty,
};

const LEVEL_LABELS: Record<StockLevel, string> = {
  ok: 'OK',
  medium: 'Médio',
  low: 'Baixo',
  empty: 'Vazio',
};

interface StockLevelBarProps {
  quantity: number;
  threshold: number | null;
  unit: string;
  compact?: boolean;
}

export function StockLevelBar({ quantity, threshold, unit, compact = false }: StockLevelBarProps) {
  const level = getStockLevel(quantity, threshold);
  const color = LEVEL_COLORS[level];
  const label = LEVEL_LABELS[level];

  // Calculate width percentage based on threshold
  const maxRef = threshold ? threshold * 3 : 100;
  const pct = Math.min((quantity / maxRef) * 100, 100);

  if (compact) {
    return (
      <View style={styles.compactRow}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.compactText, { color }]}>{label}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.quantity}>
          {quantity} {unit}
        </Text>
        <Text style={[styles.levelLabel, { color }]}>{label}</Text>
      </View>
      <View style={styles.trackBg}>
        <View style={[styles.trackFill, { width: `${Math.max(pct, 3)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantity: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  levelLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  trackBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bgSecondary,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 3,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  compactText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
});
