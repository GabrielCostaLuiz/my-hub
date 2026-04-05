// ─── Product Card ───────────────────────────────────────────────
// Card shown in the catalog list.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, fontSize, spacing } from '@/core/theme/theme';
import type { Product, ProductMarketPrice } from '../types/shopping.types';

interface ProductCardProps {
  product: Product & { marketPrices?: ProductMarketPrice[] };
  onPress: () => void;
  onLongPress?: () => void;
  selected?: boolean;
}

export function ProductCard({ product, onPress, onLongPress, selected }: ProductCardProps) {
  const stockColor = product.stockQuantity <= (product.lowStockThreshold || 0) 
    ? colors.error 
    : colors.shop;

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        stockColor === colors.error && styles.cardLowStock,
        selected && styles.cardSelected
      ]} 
      onPress={onPress} 
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={[styles.iconBox, selected && { backgroundColor: colors.shop }]}>
          {selected ? (
            <Ionicons name="checkmark" size={24} color="#FFF" />
          ) : (
            <Text style={styles.iconText}>{product.name.charAt(0).toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.details}>
            {product.category || 'Geral'} <Text style={styles.bullet}>•</Text> 
            <Text style={[styles.stock, { color: stockColor }]}> {product.stockQuantity} {product.stockUnit}</Text>
          </Text>
        </View>
        <View style={styles.priceWrap}>
          <Text style={styles.price}>R$ {product.basePrice?.toFixed(2) || '0.00'}</Text>
        </View>
      </View>

      {product.marketPrices && product.marketPrices.length > 0 && (
        <View style={styles.marketPrices}>
          {product.marketPrices.slice(0, 2).map((mp) => (
            <View key={mp.id} style={styles.marketBadge}>
              <Text style={styles.marketName}>{mp.marketName}</Text>
              <Text style={styles.marketValue}>R$ {mp.price.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {
    borderColor: colors.shop,
    backgroundColor: colors.shopBg,
  },
  cardLowStock: {
    borderColor: '#FFE0E0',
    backgroundColor: '#FFFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textSecondary,
  },
  info: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  details: {
    fontSize: 11,
    color: colors.textTertiary,
    marginTop: 2,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  bullet: {
    marginHorizontal: 4,
    color: colors.border,
  },
  stock: {
    fontWeight: '800',
  },
  priceWrap: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: fontSize.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  marketPrices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.bgSecondary,
  },
  marketBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  marketName: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.shop,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  marketValue: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
