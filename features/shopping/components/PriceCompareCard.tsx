// ─── Price Compare Card ─────────────────────────────────────────
// Card for the price comparison screen.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, fontSize, spacing } from '@/core/theme/theme';
import type { Product, ProductMarketPrice } from '../types/shopping.types';

interface PriceCompareCardProps {
  product: Product;
  marketPrices: ProductMarketPrice[];
  purchaseHistory?: {
    avg: number;
    min: number;
    max: number;
    count: number;
  };
}

export function PriceCompareCard({ product, marketPrices, purchaseHistory }: PriceCompareCardProps) {
  const bestMarket = marketPrices.length > 0
    ? marketPrices.reduce((best, mp) => mp.price < best.price ? mp : best)
    : null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        {product.category && <Text style={styles.category}>{product.category}</Text>}
      </View>

      <View style={styles.pricesRow}>
        {/* Base price */}
        {product.basePrice != null && (
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Base</Text>
            <Text style={styles.priceValue}>R$ {product.basePrice.toFixed(2)}</Text>
          </View>
        )}

        {/* Best market */}
        {bestMarket ? (
          <View style={[styles.priceBox, styles.bestBox]}>
            <Text style={[styles.priceLabel, { color: colors.success }]}>Menor</Text>
            <Text style={[styles.priceValue, { color: colors.success }]}>
              R$ {bestMarket.price.toFixed(2)}
            </Text>
            <Text style={styles.marketName}>{bestMarket.marketName}</Text>
          </View>
        ) : (
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Menor</Text>
            <Text style={styles.fallbackValue}>--</Text>
            <Text style={styles.fallbackLabel}>Sem registros</Text>
          </View>
        )}

        {/* Historical avg */}
        {purchaseHistory && purchaseHistory.count > 0 ? (
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Média</Text>
            <Text style={styles.priceValue}>R$ {purchaseHistory.avg.toFixed(2)}</Text>
            <Text style={styles.histCount}>{purchaseHistory.count} compras</Text>
          </View>
        ) : (
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Média</Text>
            <Text style={styles.fallbackValue}>--</Text>
            <Text style={styles.fallbackLabel}>Sem histórico</Text>
          </View>
        )}
      </View>

      {/* Market prices list */}
      {marketPrices.length > 1 && (
        <View style={styles.marketsList}>
          {marketPrices.map((mp) => (
            <View key={mp.id} style={styles.marketRow}>
              <Ionicons name="storefront-outline" size={12} color={colors.textTertiary} />
              <Text style={styles.marketRowName}>{mp.marketName}</Text>
              <Text style={styles.marketRowPrice}>R$ {mp.price.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Historical stats */}
      {purchaseHistory && purchaseHistory.count > 0 && (
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Mín</Text>
            <Text style={[styles.statValue, { color: colors.success }]}>
              R$ {purchaseHistory.min.toFixed(2)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Máx</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              R$ {purchaseHistory.max.toFixed(2)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgPrimary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    marginBottom: spacing.md,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  category: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  pricesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  priceBox: {
    flex: 1,
    backgroundColor: colors.bgSecondary,
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
  },
  bestBox: {
    backgroundColor: colors.successBg,
  },
  priceLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 2,
  },
  marketName: {
    fontSize: 9,
    color: colors.success,
    marginTop: 2,
  },
  histCount: {
    fontSize: 9,
    color: colors.textTertiary,
    marginTop: 2,
  },
  marketsList: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  marketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  marketRowName: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  marketRowPrice: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    marginTop: 2,
  },
  fallbackValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textTertiary,
    marginTop: 2,
  },
  fallbackLabel: {
    fontSize: 8,
    color: colors.textTertiary,
    marginTop: 2,
    textAlign: 'center',
  },
});
