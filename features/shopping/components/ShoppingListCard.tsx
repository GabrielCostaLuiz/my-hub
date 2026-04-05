// ─── Shopping List Card ─────────────────────────────────────────
// Card for a list in the index screen.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, fontSize, spacing } from '@/core/theme/theme';
import { formatShortDate } from '@/core/utils/date';
import type { ShoppingList } from '../types/shopping.types';

interface ShoppingListCardProps {
  list: ShoppingList;
  itemCount?: { total: number; checked: number };
  onPress: () => void;
  onClone?: () => void;
}

export function ShoppingListCard({ list, itemCount, onPress, onClone }: ShoppingListCardProps) {
  const isFinalized = list.status === 'finalized';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Ionicons
            name={isFinalized ? 'checkmark-circle' : 'cart-outline'}
            size={22}
            color={isFinalized ? colors.success : colors.shop}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{list.name}</Text>
          <Text style={styles.date}>
            {isFinalized && list.finalizedAt
              ? `Finalizada em ${formatShortDate(list.finalizedAt)}`
              : formatShortDate(list.createdAt)}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
      </View>

      <View style={styles.footer}>
        {itemCount && (
          <Text style={styles.countText}>
            {list.status === 'active'
              ? `${itemCount.checked}/${itemCount.total} itens`
              : `${itemCount.total} itens`}
          </Text>
        )}
        {isFinalized && list.totalPaid !== null && (
          <Text style={styles.total}>R$ {list.totalPaid.toFixed(2)}</Text>
        )}
        {isFinalized && onClone && (
          <TouchableOpacity
            style={styles.cloneBtn}
            onPress={(e) => {
              e.stopPropagation?.();
              onClone();
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="copy-outline" size={14} color={colors.shop} />
            <Text style={styles.cloneText}>Usar como base</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.shopBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  date: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  countText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  total: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.shop,
  },
  cloneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.shopBg,
  },
  cloneText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.shop,
  },
});
