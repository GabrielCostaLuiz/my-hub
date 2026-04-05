// ─── Shopping List Item ─────────────────────────────────────────
// Row component for an item inside a shopping list detail.

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, fontSize, spacing } from '@/core/theme/theme';
import type { ShoppingListItem as ItemType } from '../types/shopping.types';

interface ShoppingListItemProps {
  item: ItemType;
  readOnly?: boolean;
  isInactive?: boolean;
  onToggle?: () => void;
  onEditPrice?: (price: number) => void;
  onEditQuantity?: (qty: number) => void;
  onEditNotes?: (notes: string) => void;
  onSkip?: () => void;
  onUnskip?: () => void;
  onRemove?: () => void; // for real removal if inactive
}

export function ShoppingListItemRow({
  item,
  readOnly = false,
  isInactive = false,
  onToggle,
  onEditPrice,
  onEditQuantity,
  onEditNotes,
  onSkip,
  onUnskip,
  onRemove,
}: ShoppingListItemProps) {
  const isChecked = item.checked === 1;
  const isSkipped = item.checked === -1 || (readOnly && item.purchased === 0);

  const [priceInput, setPriceInput] = useState(item.actualPrice ? item.actualPrice.toFixed(2).replace('.', ',') : '');
  const [qtyInput, setQtyInput] = useState(item.quantity.toString());
  const [notesInput, setNotesInput] = useState(item.notes || '');

  useEffect(() => {
    if (item.actualPrice) setPriceInput(item.actualPrice.toFixed(2).replace('.', ','));
  }, [item.actualPrice]);

  useEffect(() => {
    setQtyInput(item.quantity.toString());
  }, [item.quantity]);

  useEffect(() => {
    setNotesInput(item.notes || '');
  }, [item.notes]);

  const handlePriceBlur = () => {
    if (!onEditPrice) return;
    const num = parseFloat(priceInput.replace(',', '.'));
    if (!isNaN(num)) onEditPrice(num);
  };

  const handleQtyBlur = () => {
    if (!onEditQuantity) return;
    const num = parseFloat(qtyInput.replace(',', '.'));
    if (!isNaN(num) && num > 0) onEditQuantity(num);
  };

  const handleNotesBlur = () => {
    if (!onEditNotes) return;
    onEditNotes(notesInput);
  };

  return (
    <View style={[styles.card, isSkipped && { opacity: 0.6 }]}>
      {/* Checkbox */}
      {!readOnly && !isSkipped && !isInactive && (
        <View style={styles.checkboxContainer}>
          <TouchableOpacity onPress={onToggle} activeOpacity={0.7} style={styles.checkboxTouch}>
            {isChecked ? (
              <View style={styles.checkboxChecked}>
                <Ionicons name="checkmark" size={16} color="#FFF" />
              </View>
            ) : (
              <View style={styles.checkboxUnchecked} />
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <Text style={[styles.name, (isChecked || isSkipped) && !isInactive && styles.nameChecked]} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.meta}>
              {item.referencePrice != null && `Ref: R$ ${item.referencePrice.toFixed(2)}`}
            </Text>
          </View>

          {!readOnly && (
            <TouchableOpacity 
              onPress={isInactive ? onRemove : (isSkipped ? onUnskip : onSkip)} 
              hitSlop={10} 
              style={styles.removeBtn}
            >
              <Ionicons name={isSkipped ? "add" : "close"} size={20} color={isSkipped ? colors.shop : colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Input */}
        {!readOnly && !isSkipped && !isInactive && (
          <View style={[styles.inputRow, { marginBottom: 8 }]}>
            <Text style={[styles.inputLabel, !isChecked && { opacity: 0.5 }]}>Preço Pago</Text>
            <View style={styles.inputContainer}>
              <Text style={[styles.inputCurrency, !isChecked && { opacity: 0.5 }]}>R$</Text>
              <TextInput
                style={[styles.textInput, !isChecked && styles.textInputDisabled]}
                keyboardType="decimal-pad"
                value={priceInput}
                onChangeText={setPriceInput}
                onBlur={handlePriceBlur}
                placeholder="0,00"
                placeholderTextColor={colors.textTertiary + '80'}
              />
            </View>
          </View>
        )}

        {/* Quantity Input */}
        {!readOnly && !isSkipped && (
          <View style={styles.inputRow}>
            <Text style={[styles.inputLabel, !isChecked && { opacity: 0.5 }]}>Quantidade</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.textInput, !isChecked && styles.textInputDisabled]}
                keyboardType="decimal-pad"
                value={qtyInput}
                onChangeText={setQtyInput}
                onBlur={handleQtyBlur}
                placeholder="1"
                placeholderTextColor={colors.textTertiary + '80'}
              />
              <Text style={[styles.inputUnit, !isChecked && { opacity: 0.5 }]}>{item.quantityUnit ?? 'un'}</Text>
            </View>
          </View>
        )}
        
        {/* ReadOnly Total */}
        {readOnly && (
          <Text style={styles.readOnlyTotal}>
            R$ {((item.actualPrice ?? item.referencePrice ?? 0) * item.quantity).toFixed(2)}
          </Text>
        )}

        {/* Skipped Notes Input */}
        {isSkipped && !isInactive && !readOnly && (
          <View style={[styles.inputRow, { marginTop: 4 }]}>
            <TextInput
              style={styles.notesInput}
              multiline
              value={notesInput}
              onChangeText={setNotesInput}
              onBlur={handleNotesBlur}
              placeholder="Motivo (opcional)..."
              placeholderTextColor={colors.textTertiary + '80'}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(195, 198, 215, 0.2)', // outline-variant/20 essentially
    shadowColor: '#141b2b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 12,
  },
  checkboxContainer: {
    paddingTop: 2,
  },
  checkboxTouch: {
    padding: 4,
    margin: -4,
  },
  checkboxChecked: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: colors.shop, // secondary
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxUnchecked: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
  },
  content: {
    flex: 1,
    paddingTop: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleWrap: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: colors.textTertiary,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  removeBtn: {
    padding: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textTertiary,
    textTransform: 'uppercase',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 36,
    minWidth: 100,
  },
  inputCurrency: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    marginRight: 6,
  },
  inputUnit: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    marginLeft: 6,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    padding: 0,
    margin: 0,
  },
  textInputDisabled: {
    color: colors.textTertiary,
  },
  readOnlyTotal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.shop,
    marginTop: 4,
  },
  notesInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    backgroundColor: colors.bgSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    textAlignVertical: 'top',
  },
});
