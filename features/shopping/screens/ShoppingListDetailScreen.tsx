// ─── Shopping List Detail Screen ────────────────────────────────
// Active list detail with items, checkboxes, running total, finalize.

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Text, SectionList, TouchableOpacity, StyleSheet, View, Animated, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '@/core/theme/theme';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useShoppingStore } from '../stores/shoppingStore';
import { ShoppingListItemRow } from '../components/ShoppingListItem';
import { AddItemSheet } from '../components/AddItemSheet';
import { FinalizeSheet } from '../components/FinalizeSheet';
import type { ShoppingListItem, AddListItemInput } from '../types/shopping.types';

export function ShoppingListDetailScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const router = useRouter();
  const parsedId = parseInt(listId ?? '0', 10);

  const {
    currentListItems,
    catalog,
    activeLists,
    finalizedLists,
    loadListDetail,
    loadCatalog,
    toggleItem,
    updateItemPrice,
    updateItemQuantity,
    removeItem,
    skipItem,
    addItemToList,
    finalizeList,
    startShopping,
    cancelShopping,
    deleteList,
    updateItemNotes,
    getRunningTotal,
  } = useShoppingStore();

  const [showAddItem, setShowAddItem] = useState(false);
  const [showFinalize, setShowFinalize] = useState(false);

  // Find the list from both active/finalized
  const list = [...activeLists, ...finalizedLists].find(l => l.id === parsedId);
  const isFinalized = list?.status === 'finalized';
  const isInactive = list?.status === 'inactive';

  useEffect(() => {
    if (parsedId) {
      loadListDetail(parsedId);
      loadCatalog();
    }
  }, [parsedId]);

  const totals = getRunningTotal();
  const checkedItemsCount = currentListItems.filter(i => i.checked === 1).length;
  const totalItemsCount = currentListItems.length;
  const progressPercent = totalItemsCount > 0 ? (checkedItemsCount / totalItemsCount) * 100 : 0;

  // Group items by category from matching product in catalog
  const sections = useMemo(() => {
    const groups: Record<string, typeof currentListItems> = {};
    const skippedItems: typeof currentListItems = [];

    currentListItems.forEach(item => {
      // If it's skipped or it's a history list and wasn't purchased
      if (item.checked === -1 || (isFinalized && item.purchased === 0)) {
        skippedItems.push(item);
        return;
      }

      const product = catalog.find(p => p.id === item.productId);
      const cat = product?.category ?? 'Outros';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });

    const standardSections = Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([title, data]) => ({
        title,
        data,
      }));

    if (skippedItems.length > 0) {
      standardSections.push({
        title: 'Não Comprados',
        data: skippedItems,
      });
    }

    return standardSections;
  }, [currentListItems, catalog]);

  const handleAddItem = async (item: AddListItemInput) => {
    await addItemToList(parsedId, item);
  };

  const handleSavePrice = async (item: ShoppingListItem, price: number) => {
    await updateItemPrice(item.id, price);
  };

  const handleFinalize = async (notes?: string) => {
    await finalizeList(parsedId, notes);
    router.back();
  };

  const handleCancelShopping = () => {
    Alert.alert(
      "Cancelar Compra",
      "Tem certeza que deseja cancelar? O progresso da compra será zerado.",
      [
        { text: "Não", style: "cancel" },
        { text: "Sim, Cancelar", style: "destructive", onPress: async () => {
            await cancelShopping(parsedId);
        }}
      ]
    );
  };

  const handleDeleteList = () => {
    Alert.alert(
      "Excluir Lista",
      "Tem certeza que deseja excluir esta lista inteira?",
      [
        { text: "Não", style: "cancel" },
        { text: "Sim, Excluir", style: "destructive", onPress: async () => {
            await deleteList(parsedId);
            router.back();
        }}
      ]
    );
  };

  const renderItem = useCallback(
    ({ item }: { item: ShoppingListItem }) => (
      <ShoppingListItemRow
        item={item}
        readOnly={isFinalized}
        isInactive={isInactive}
        onToggle={() => toggleItem(item.id)}
        onEditPrice={(val) => handleSavePrice(item, val)}
        onEditQuantity={(val) => updateItemQuantity(item.id, val)}
        onEditNotes={(val) => updateItemNotes(item.id, val)}
        onSkip={() => skipItem(item.id, true)}
        onUnskip={() => skipItem(item.id, false)}
        onRemove={() => removeItem(item.id)}
      />
    ),
    [isFinalized, isInactive, toggleItem, skipItem, removeItem, updateItemPrice, updateItemQuantity, updateItemNotes]
  );

  return (
    <ScreenContainer withSafeTop={false}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: list?.name ?? 'Lista',
          headerStyle: { backgroundColor: colors.bgPrimary },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
          headerRight: () => {
            if (list?.status === 'active') {
              return (
                <TouchableOpacity onPress={handleCancelShopping} style={{ padding: 8 }}>
                  <Text style={{ color: '#ff5252', fontWeight: '800' }}>Cancelar</Text>
                </TouchableOpacity>
              )
            } else if (list?.status === 'inactive') {
              return (
                <TouchableOpacity onPress={handleDeleteList} style={{ padding: 8 }}>
                  <Ionicons name="trash-bin" size={20} color="#ff5252" />
                </TouchableOpacity>
              )
            }
            return null;
          },
        }}
      />

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            {/* Momentum / Progress Section */}
            {list?.status === 'active' ? (
              <View style={styles.progressSection}>
                <View style={styles.progressTop}>
                  <View>
                    <Text style={styles.progressLabel}>Status da Compra</Text>
                    <Text style={styles.progressTitle}>Itens no Carrinho</Text>
                  </View>
                  <View style={styles.progressCountBlock}>
                    <Text style={styles.progressChecked}>{checkedItemsCount}</Text>
                    <Text style={styles.progressTotal}>/ {totalItemsCount}</Text>
                  </View>
                </View>
                {/* Bar */}
                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
                </View>
              </View>
            ) : (
              <View style={styles.progressSection}>
                <View style={styles.progressTop}>
                  <View>
                    <Text style={styles.progressLabel}>Resumo da Lista</Text>
                    <Text style={styles.progressTitle}>Total de Itens</Text>
                  </View>
                  <View style={styles.progressCountBlock}>
                    <Text style={styles.progressChecked}>{totalItemsCount}</Text>
                    <Text style={styles.progressTotal}>itens</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Sticky Totals Bar */}
            <View style={styles.totalsScroll}>
              <View style={styles.totalsCard}>
                <Text style={styles.totalsCardLabel}>Subtotal Atual</Text>
                <Text style={styles.totalsCardValueActive}>R$ {totals.checked.toFixed(2)}</Text>
              </View>
              <View style={styles.totalsCard}>
                <Text style={styles.totalsCardLabel}>Total Estimado</Text>
                <Text style={styles.totalsCardValuePassive}>R$ {totals.total.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        }
        renderSectionHeader={({ section: { title }}) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionPill} />
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="cart-outline" size={48} color={colors.textTertiary} opacity={0.5} />
            <Text style={styles.emptyText}>Lista vazia — adicione itens</Text>
          </View>
        }
      />

      {/* Bottom actions */}
      {list?.status === 'inactive' && (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.fabContainerActive, { flex: 0.8, marginRight: 12, backgroundColor: colors.shop }]}
            onPress={() => setShowAddItem(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={24} color="#FFF" />
            <Text style={styles.fabTextActive}>Adicionar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.fabContainerInactive, totalItemsCount === 0 && { opacity: 0.5 }]}
            onPress={async () => {
              if (totalItemsCount > 0) await startShopping(parsedId);
            }}
            activeOpacity={totalItemsCount > 0 ? 0.8 : 1}
            disabled={totalItemsCount === 0}
          >
            <Text style={styles.fabTextInactive}>Iniciar Compra</Text>
            <Ionicons name="play" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      )}

      {list?.status === 'active' && (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.fabContainerActive, { flex: 0.8, marginRight: 12, backgroundColor: colors.shop }]}
            onPress={() => setShowAddItem(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={24} color="#FFF" />
            <Text style={styles.fabTextActive}>Adicionar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.fabContainerActive, 
              { flex: 1.2 }, 
              checkedItemsCount === 0 && { opacity: 0.5 }
            ]}
            onPress={() => {
              if (checkedItemsCount > 0) setShowFinalize(true);
            }}
            activeOpacity={checkedItemsCount > 0 ? 0.8 : 1}
            disabled={checkedItemsCount === 0}
          >
            <Text style={styles.fabTextActive}>Finalizar Compra</Text>
            <Ionicons name="bag-check" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      )}

      {list?.status === 'finalized' && (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.fabContainerActive, { backgroundColor: colors.accent }]}
            onPress={async () => {
               const newList = await useShoppingStore.getState().cloneList(parsedId);
               if (newList) {
                 router.replace({ pathname: '/shopping/[listId]', params: { listId: newList.id.toString() } });
               }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.fabTextActive}>Reutilizar (Cópia)</Text>
            <Ionicons name="copy-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Sheets */}
      <AddItemSheet
        isOpen={showAddItem}
        onClose={() => setShowAddItem(false)}
        onAdd={handleAddItem}
      />
      <FinalizeSheet
        isOpen={showFinalize}
        onClose={() => setShowFinalize(false)}
        items={currentListItems}
        onConfirm={handleFinalize}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 160,
  },
  headerContainer: {
    marginBottom: 24,
  },
  progressSection: {
    backgroundColor: 'rgba(20, 27, 43, 0.03)', // ~ surface-container-low
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  progressTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  progressCountBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  progressChecked: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.shop,
  },
  progressTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  progressBarTrack: {
    width: '100%',
    height: 12,
    backgroundColor: 'rgba(20, 27, 43, 0.08)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.shop,
    borderRadius: 6,
  },
  totalsScroll: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
  },
  totalsCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: 'rgba(20, 27, 43, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  totalsCardLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  totalsCardValueActive: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.shop,
  },
  totalsCardValuePassive: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textTertiary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionPill: {
    width: 4,
    height: 24,
    backgroundColor: colors.shop,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: -0.5,
  },
  emptyWrap: {
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textTertiary,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 24, // hover above bottom nav
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  fabContainerActive: {
    backgroundColor: '#006058', // Primary tone from HTML
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 32,
    gap: 8,
    shadowColor: '#006058',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  fabContainerInactive: {
    flex: 1,
    backgroundColor: '#ffb95f', // Dim warning/inactive
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 32,
    gap: 8,
    shadowColor: '#ffb95f',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  fabTextActive: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  fabTextInactive: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  fabContainerSecondary: {
    backgroundColor: colors.accent,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
});
