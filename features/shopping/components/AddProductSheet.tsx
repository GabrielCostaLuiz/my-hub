// ─── Add Product Sheet ──────────────────────────────────────────
// Bottom sheet for creating/editing a product in the catalog.

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { BottomSheet } from '@/core/components/BottomSheet';
import { AppTextInput } from '@/core/components/TextInput';
import { colors, fontSize, spacing, radius } from '@/core/theme/theme';
import { useShoppingStore, DEFAULT_CATEGORIES } from '../stores/shoppingStore';
import type { Product, CreateProductInput } from '../types/shopping.types';

interface AddProductSheetProps {
  isOpen: boolean;
  onClose: () => void;
  editProduct?: Product | null;
}

const STOCK_UNITS = ['un', 'kg', 'g', 'L', 'ml', 'pct', 'cx', 'dz'];

export function AddProductSheet({ isOpen, onClose, editProduct }: AddProductSheetProps) {
  const { createProduct, updateProduct, categories } = useShoppingStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [stockUnit, setStockUnit] = useState('un');
  const [stockQty, setStockQty] = useState('0');
  const [basePrice, setBasePrice] = useState('');
  const [lowThreshold, setLowThreshold] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editProduct) {
      setName(editProduct.name);
      setCategory(editProduct.category ?? '');
      setStockUnit(editProduct.stockUnit);
      setStockQty(editProduct.stockQuantity.toString());
      setBasePrice(editProduct.basePrice?.toFixed(2) ?? '');
      setLowThreshold(editProduct.lowStockThreshold?.toString() ?? '');
    } else {
      resetForm();
    }
  }, [editProduct, isOpen]);

  const resetForm = () => {
    setName('');
    setCategory('');
    setCustomCategory('');
    setStockUnit('un');
    setStockQty('0');
    setBasePrice('');
    setLowThreshold('3');
    setErrors({});
  };

  const handleSave = async () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Nome obrigatório';
    if (!lowThreshold.trim()) e.lowThreshold = 'Limite obrigatório';
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    const finalCategory = customCategory.trim() || category;

    const data: CreateProductInput = {
      name: name.trim(),
      category: finalCategory || undefined,
      stockUnit,
      stockQuantity: parseFloat(stockQty) || 0,
      basePrice: basePrice ? parseFloat(basePrice) : undefined,
      lowStockThreshold: lowThreshold ? parseFloat(lowThreshold) : undefined,
    };

    if (editProduct) {
      await updateProduct(editProduct.id, data);
    } else {
      await createProduct(data);
    }

    resetForm();
    onClose();
  };

  const isUnchanged = editProduct && 
    name === editProduct.name && 
    (customCategory.trim() || category) === (editProduct.category ?? '') && 
    stockUnit === editProduct.stockUnit && 
    stockQty === (editProduct.stockQuantity ?? 0).toString() && 
    basePrice === (editProduct.basePrice != null ? editProduct.basePrice.toString() : '') && 
    lowThreshold === (editProduct.lowStockThreshold != null ? editProduct.lowStockThreshold.toString() : '');
  
  const isDisabled = !name.trim() || !lowThreshold.trim() || (isUnchanged && !Object.keys(errors).length);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={() => { resetForm(); onClose(); }}
      title={editProduct ? 'Editar Produto' : 'Novo Produto'}
      enableDynamicSizing={false}
      snapPoints={['85%']}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppTextInput
          label="Nome *"
          placeholder="Ex: Peito de frango"
          value={name}
          onChangeText={(t) => { setName(t); setErrors({}); }}
          error={errors.name}
        />

        {/* Category pills */}
        <Text style={styles.label}>Categoria</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.pill, category === cat && styles.pillActive]}
              onPress={() => { setCategory(cat); setCustomCategory(''); }}
            >
              <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <AppTextInput
          placeholder="Ou digite uma nova categoria..."
          value={customCategory}
          onChangeText={(t) => { setCustomCategory(t); setCategory(''); }}
        />

        {/* Stock unit pills */}
        <Text style={styles.label}>Unidade de estoque</Text>
        <View style={styles.unitRow}>
          {STOCK_UNITS.map((u) => (
            <TouchableOpacity
              key={u}
              style={[styles.unitPill, stockUnit === u && styles.unitPillActive]}
              onPress={() => setStockUnit(u)}
            >
              <Text style={[styles.unitText, stockUnit === u && styles.unitTextActive]}>
                {u}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <AppTextInput
              label="Qtd. em estoque"
              placeholder="0"
              value={stockQty}
              onChangeText={setStockQty}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppTextInput
              label="Preço base (R$)"
              placeholder="0.00"
              value={basePrice}
              onChangeText={setBasePrice}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <AppTextInput
          label="Limite estoque baixo *"
          placeholder="Ex: 3 (alerta quando ≤ 3)"
          value={lowThreshold}
          onChangeText={(t) => { setLowThreshold(t); setErrors({}); }}
          keyboardType="decimal-pad"
          error={errors.lowThreshold}
        />

        <TouchableOpacity 
          style={[styles.saveBtn, isDisabled && { opacity: 0.5 }]} 
          onPress={() => {
            if (!isDisabled) handleSave();
          }} 
          activeOpacity={isDisabled ? 1 : 0.8}
          disabled={!!isDisabled}
        >
          <Text style={styles.saveBtnText}>
            {editProduct ? 'Salvar Alterações' : 'Adicionar Produto'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  pillScroll: {
    marginBottom: spacing.sm,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.bgSecondary,
    marginRight: spacing.sm,
  },
  pillActive: {
    backgroundColor: colors.shop,
  },
  pillText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  unitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  unitPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.bgSecondary,
  },
  unitPillActive: {
    backgroundColor: colors.shop,
  },
  unitText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  unitTextActive: {
    color: '#FFF',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  saveBtn: {
    backgroundColor: colors.shop,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
