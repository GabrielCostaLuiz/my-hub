// ─── Add Item Sheet ─────────────────────────────────────────────
// Add item to shopping list — pick from catalog or type free-form.

import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '@/core/components/BottomSheet';
import { SearchBar } from '@/core/components/SearchBar';
import { AppTextInput } from '@/core/components/TextInput';
import { colors, fontSize, spacing, radius } from '@/core/theme/theme';
import { useShoppingStore } from '../stores/shoppingStore';
import type { Product, AddListItemInput } from '../types/shopping.types';

interface AddItemSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: AddListItemInput) => void;
}

export function AddItemSheet({ isOpen, onClose, onAdd }: AddItemSheetProps) {
  const catalog = useShoppingStore(s => s.catalog);
  const currentListItems = useShoppingStore(s => s.currentListItems);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'search' | 'manual'>('search');
  const [manualName, setManualName] = useState('');
  const [manualQty, setManualQty] = useState('1');
  const [manualUnit, setManualUnit] = useState('');
  const [manualPrice, setManualPrice] = useState('');

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return catalog.slice(0, 20);
    const q = search.toLowerCase();
    return catalog.filter(p => p.name.toLowerCase().includes(q)).slice(0, 20);
  }, [catalog, search]);

  const handleSelectProduct = (product: Product) => {
    onAdd({
      productId: product.id,
      name: product.name,
      quantity: 1,
      quantityUnit: product.stockUnit,
      referencePrice: product.basePrice ?? undefined,
    });
    setSearch('');
    onClose();
  };

  const handleAddManual = () => {
    if (!manualName.trim()) return;
    onAdd({
      name: manualName.trim(),
      quantity: parseFloat(manualQty) || 1,
      quantityUnit: manualUnit || undefined,
      referencePrice: manualPrice ? parseFloat(manualPrice) : undefined,
    });
    setManualName('');
    setManualQty('1');
    setManualUnit('');
    setManualPrice('');
    setMode('search');
    onClose();
  };

  const handleClose = () => {
    setSearch('');
    setMode('search');
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title="Adicionar Item"
      enableDynamicSizing={false}
      snapPoints={['75%']}
    >
      {/* Toggle */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, mode === 'search' && styles.activeTab]}
          onPress={() => setMode('search')}
        >
          <Text style={[styles.tabText, mode === 'search' && styles.activeTabText]}>
            Do Catálogo
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === 'manual' && styles.activeTab]}
          onPress={() => setMode('manual')}
        >
          <Text style={[styles.tabText, mode === 'manual' && styles.activeTabText]}>
            Avulso
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'search' ? (
        <>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar produto..." />
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id.toString()}
            style={{ maxHeight: 300, marginTop: spacing.md }}
            renderItem={({ item }) => {
              const inList = currentListItems.some(i => i.productId === item.id);
              return (
              <TouchableOpacity
                style={[styles.productRow, inList && { opacity: 0.5 }]}
                onPress={() => !inList && handleSelectProduct(item)}
                activeOpacity={inList ? 1 : 0.7}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productMeta}>
                    {item.stockQuantity} {item.stockUnit}
                    {item.basePrice != null && ` · R$ ${item.basePrice.toFixed(2)}`}
                  </Text>
                </View>
                {inList ? (
                   <View style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
                     <Ionicons name="checkmark-circle" size={20} color={colors.textSecondary} />
                     <Text style={{fontSize: 12, color: colors.textSecondary, fontWeight: 'bold'}}>Na lista</Text>
                   </View>
                ) : (
                  <Ionicons name="add-circle" size={22} color={colors.shop} />
                )}
              </TouchableOpacity>
            )}}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {search ? 'Nenhum produto encontrado' : 'Catálogo vazio'}
              </Text>
            }
          />
        </>
      ) : (
        <View style={{ marginTop: spacing.md }}>
          <AppTextInput
            label="Nome do item"
            placeholder="Ex: Pão francês"
            value={manualName}
            onChangeText={setManualName}
            autoFocus
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppTextInput
                label="Quantidade"
                placeholder="1"
                value={manualQty}
                onChangeText={setManualQty}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppTextInput
                label="Unidade"
                placeholder="un, kg, L..."
                value={manualUnit}
                onChangeText={setManualUnit}
              />
            </View>
          </View>
          <AppTextInput
            label="Preço referência (opcional)"
            placeholder="0.00"
            value={manualPrice}
            onChangeText={setManualPrice}
            keyboardType="decimal-pad"
          />
          <TouchableOpacity 
            style={[styles.addBtn, !manualName.trim() && { opacity: 0.5 }]} 
            onPress={() => {
              if (manualName.trim()) handleAddManual();
            }} 
            activeOpacity={manualName.trim() ? 0.8 : 1}
            disabled={!manualName.trim()}
          >
            <Text style={styles.addBtnText}>Adicionar Item</Text>
          </TouchableOpacity>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.bgSecondary,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: colors.shop,
  },
  tabText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: '#FFF',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  productName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  productMeta: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  addBtn: {
    backgroundColor: colors.shop,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
