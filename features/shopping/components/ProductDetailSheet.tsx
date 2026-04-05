// ─── Product Detail Sheet ───────────────────────────────────────
// View product details, adjust stock manually, manage market prices.

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { BottomSheet } from '@/core/components/BottomSheet';
import { AppTextInput } from '@/core/components/TextInput';
import { StockLevelBar } from './StockLevelBar';
import { colors, fontSize, spacing } from '@/core/theme/theme';
import { useShoppingStore } from '../stores/shoppingStore';
import type { Product } from '../types/shopping.types';

interface ProductDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onEdit: () => void;
}

export function ProductDetailSheet({ isOpen, onClose, product, onEdit }: ProductDetailSheetProps) {
  const { productMarketPrices, loadMarketPrices, addMarketPrice, removeMarketPrice } = useShoppingStore();

  const [newMarket, setNewMarket] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [showAddPrice, setShowAddPrice] = useState(false);

  const marketPrices = product?.id ? productMarketPrices[product.id] ?? [] : [];

  useEffect(() => {
    if (isOpen && product?.id) {
      loadMarketPrices(product.id);
    }
  }, [isOpen, product?.id]);

  if (!product) return null;

  const handleAddMarketPrice = async () => {
    if (!newMarket.trim() || !newPrice.trim()) return;
    const price = parseFloat(newPrice.replace(',', '.'));
    if (isNaN(price)) return;
    await addMarketPrice(product.id, newMarket.trim(), price);
    await useShoppingStore.getState().loadCatalog(); // Refresh catalog to show new price immediately
    setNewMarket('');
    setNewPrice('');
    setShowAddPrice(false);
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      enableDynamicSizing={false}
      snapPoints={['55%', '85%']}
    >
      <BottomSheetScrollView showsVerticalScrollIndicator={false}>
      {/* Category & unit */}
      <View style={styles.metaRow}>
        {product.category && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{product.category}</Text>
          </View>
        )}
        <Text style={styles.unit}>{product.stockUnit}</Text>
      </View>

      {/* Stock */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estoque</Text>
        <StockLevelBar
          quantity={product.stockQuantity}
          threshold={product.lowStockThreshold}
          unit={product.stockUnit}
        />
      </View>

      {/* Base price */}
      {product.basePrice != null && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preço Base</Text>
          <Text style={styles.priceValue}>R$ {product.basePrice.toFixed(2)}</Text>
        </View>
      )}

      {/* Market prices */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Preços de Mercado</Text>
          {!showAddPrice && (
            <TouchableOpacity onPress={() => setShowAddPrice(true)}>
              <Ionicons name="add-circle" size={22} color={colors.shop} />
            </TouchableOpacity>
          )}
        </View>

        {showAddPrice && (
          <View style={styles.addPriceBox}>
            <AppTextInput
              label="Mercado"
              placeholder="Ex: Assaí"
              value={newMarket}
              onChangeText={setNewMarket}
            />
            <AppTextInput
              label="Preço (R$)"
              placeholder="0.00"
              value={newPrice}
              onChangeText={setNewPrice}
              keyboardType="decimal-pad"
            />
            <View style={styles.adjustActions}>
              <TouchableOpacity onPress={() => setShowAddPrice(false)} style={styles.cancelSmall}>
                <Text style={styles.cancelSmallText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={async () => {
                   await handleAddMarketPrice();
                   await useShoppingStore.getState().loadCatalog();
                }} 
                style={styles.saveSmall}
              >
                <Text style={styles.saveSmallText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {marketPrices.length === 0 && !showAddPrice ? (
          <Text style={styles.emptyText}>Nenhum preço cadastrado</Text>
        ) : (
          marketPrices.map((mp) => (
            <View key={mp.id} style={styles.marketRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.marketName}>{mp.marketName}</Text>
              </View>
              <Text style={styles.marketPrice}>R$ {mp.price.toFixed(2)}</Text>
              <TouchableOpacity
                onPress={async () => {
                  await removeMarketPrice(mp.id, product.id);
                  await useShoppingStore.getState().loadCatalog();
                }}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={16} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* Edit button */}
      <TouchableOpacity style={styles.editBtn} onPress={onEdit} activeOpacity={0.8}>
        <Ionicons name="create-outline" size={18} color="#FFF" />
        <Text style={styles.editBtnText}>Editar Produto</Text>
      </TouchableOpacity>
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  badge: {
    backgroundColor: colors.shopBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.shop,
  },
  unit: {
    fontSize: fontSize.sm,
    color: colors.textTertiary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  priceValue: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
  },
  linkText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.shop,
  },
  adjustBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderRadius: 12,
  },
  adjustRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  adjustActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  cancelSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: colors.bgTertiary,
  },
  cancelSmallText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  saveSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: colors.shop,
  },
  saveSmallText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: '#FFF',
  },
  addPriceBox: {
    marginTop: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderRadius: 12,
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
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.shop,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  editBtnText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
