// ─── Edit Price Sheet ───────────────────────────────────────────
// 3 options: select market price, enter custom, or cancel.

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '@/core/components/BottomSheet';
import { AppTextInput } from '@/core/components/TextInput';
import { colors, fontSize, spacing, radius } from '@/core/theme/theme';
import { useShoppingStore } from '../stores/shoppingStore';
import type { ShoppingListItem, ProductMarketPrice } from '../types/shopping.types';

interface EditPriceSheetProps {
  isOpen: boolean;
  onClose: () => void;
  item: ShoppingListItem | null;
  onSave: (price: number) => void;
}

export function EditPriceSheet({ isOpen, onClose, item, onSave }: EditPriceSheetProps) {
  const { productMarketPrices, loadMarketPrices } = useShoppingStore();
  const [customPrice, setCustomPrice] = useState('');

  const marketPrices = item?.productId
    ? productMarketPrices[item.productId] ?? []
    : [];

  useEffect(() => {
    if (isOpen && item?.productId) {
      loadMarketPrices(item.productId);
    }
    if (isOpen && item) {
      setCustomPrice(item.actualPrice?.toFixed(2) ?? item.referencePrice?.toFixed(2) ?? '');
    }
  }, [isOpen, item?.productId]);

  const handleSelectMarketPrice = (price: number) => {
    onSave(price);
    onClose();
  };

  const handleCustomSave = () => {
    const val = parseFloat(customPrice);
    if (!isNaN(val) && val >= 0) {
      onSave(val);
      onClose();
    }
  };

  if (!item) return null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={`Preço: ${item.name}`}>
      {/* Market prices */}
      {marketPrices.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preços de Mercado</Text>
          {marketPrices.map((mp) => (
            <TouchableOpacity
              key={mp.id}
              style={styles.marketRow}
              onPress={() => handleSelectMarketPrice(mp.price)}
              activeOpacity={0.7}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.marketName}>{mp.marketName}</Text>
              </View>
              <Text style={styles.marketPrice}>R$ {mp.price.toFixed(2)}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Custom price */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preço Manual</Text>
        <View style={styles.customRow}>
          <View style={{ flex: 1 }}>
            <AppTextInput
              placeholder="0.00"
              value={customPrice}
              onChangeText={setCustomPrice}
              keyboardType="decimal-pad"
            />
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={handleCustomSave} activeOpacity={0.8}>
            <Text style={styles.saveBtnText}>Aplicar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  marketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  marketName: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  marketPrice: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.shop,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  saveBtn: {
    backgroundColor: colors.shop,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 0,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
});
