import React, { useEffect, useMemo } from 'react';
import { FlatList, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@/core/theme/theme';
import { EmptyState } from '@/core/components/EmptyState';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useShoppingStore } from '../stores/shoppingStore';
import type { ShoppingListExtended } from '../types/shopping.types';
import { SearchBar } from '@/core/components/SearchBar';
import { CreateListSheet } from '../components/CreateListSheet';

export function ShoppingListsScreen() {
  const router = useRouter();
  const { activeLists, loadActiveLists, createList, isLoading } = useShoppingStore();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showCreate, setShowCreate] = React.useState(false);
  
  // Selection
  const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
  const isSelectionMode = selectedIds.length > 0;
  
  const { deleteMultipleLists } = useShoppingStore();

  useEffect(() => {
    loadActiveLists();
  }, []);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkDelete = () => {
    Alert.alert('Excluir Listas', `Deseja excluir ${selectedIds.length} listas?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: async () => {
            await deleteMultipleLists(selectedIds);
            setSelectedIds([]);
        }}
    ]);
  };

  const stats = useMemo(() => {
    const total = activeLists.length;
    const totalItems = activeLists.reduce((sum, l) => sum + (l.itemCount || 0), 0);
    const totalValue = activeLists.reduce((sum, l) => sum + (l.totalValue || 0), 0);
    return { total, totalItems, totalValue };
  }, [activeLists]);

  const filteredLists = useMemo(() => {
    if (!searchQuery.trim()) return activeLists;
    const q = searchQuery.toLowerCase();
    return activeLists.filter(l => l.name.toLowerCase().includes(q));
  }, [activeLists, searchQuery]);

function ListCard({ 
  item, 
  isSelected, 
  isSelectionMode, 
  onPress, 
  onLongPress 
}: { 
  item: ShoppingListExtended, 
  isSelected: boolean, 
  isSelectionMode: boolean,
  onPress: () => void,
  onLongPress: () => void
}) {
  const router = useRouter();
  
  return (
    <TouchableOpacity
      style={[
        styles.card, 
        isSelected && { 
          borderColor: colors.shop, 
          backgroundColor: colors.shopBg, 
          borderWidth: 2 
        }
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, isSelected && { backgroundColor: colors.shop }]}>
          {isSelected ? (
            <Ionicons name="checkmark" size={24} color="#FFF" />
          ) : (
            <Ionicons name="cart" size={24} color={colors.shop} />
          )}
        </View>
        <View style={styles.cardTitleWrap}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.name} 
          </Text>
          {item.status === 'active' && (
            <Text style={{color: colors.success, fontSize: 10, fontWeight: '700', textTransform: 'uppercase'}}>
               • Em andamento
            </Text>
          )}
          <Text style={styles.cardMeta}>
            {item.itemCount || 0} itens • R$ {(item.totalValue || 0).toFixed(2)}
          </Text>
        </View>
        {!isSelectionMode && (
          <View style={styles.chevronWrap}>
            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
          </View>
        )}
      </View>

      {item.status === 'active' && (
        <View style={styles.progressBarWrap}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${(item.itemCount || 0) > 0 ? ((item.checkedCount || 0) / (item.itemCount || 1)) * 100 : 0}%` }
            ]} 
          />
        </View>
      )}
      
      <View style={styles.cardFooter}>
        <View>
          {item.status === 'active' ? (
            <Text style={styles.progressText}>
              {item.checkedCount || 0} de {item.itemCount || 0} marcados
            </Text>
          ) : (
            <Text style={styles.progressText}>
              {item.itemCount || 0} Itens
            </Text>
          )}
        </View>
        <Text style={styles.dateText}>
          {new Date(item.createdAt).toLocaleDateString('pt-BR')}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

  return (
    <ScreenContainer backgroundColor={colors.bgSecondary}>
      <FlatList
        data={filteredLists}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <View style={styles.pageHeader}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                    <Text style={styles.pageTitle}>{isSelectionMode ? 'Selecionadas' : 'Listas'}</Text>
                    <Text style={styles.pageDesc}>
                        {isSelectionMode ? `${selectedIds.length} listas marcadas` : 'Suas compras ativas'}
                    </Text>
                </View>
                {isSelectionMode && (
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity 
                            style={{ backgroundColor: '#F3F4F6', padding: 8, borderRadius: 20 }}
                            onPress={() => setSelectedIds([])}
                        >
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={{ backgroundColor: '#FEF2F2', padding: 8, borderRadius: 20 }}
                            onPress={handleBulkDelete}
                        >
                            <Ionicons name="trash" size={24} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                )}
              </View>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <View style={[styles.summaryIconBox, { backgroundColor: colors.shopBg }]}>
                  <Ionicons name="list" size={20} color={colors.shop} />
                </View>
                <Text style={styles.summaryValue}>{stats.total}</Text>
                <Text style={styles.summaryLabel}>Listas</Text>
              </View>
              <View style={[styles.summaryItem, styles.summaryDivider]}>
                <View style={[styles.summaryIconBox, { backgroundColor: colors.bgTertiary }]}>
                  <Ionicons name="cart" size={20} color={colors.textSecondary} />
                </View>
                <Text style={styles.summaryValue}>{stats.totalItems}</Text>
                <Text style={styles.summaryLabel}>Itens</Text>
              </View>
              <View style={styles.summaryItem}>
                <View style={[styles.summaryIconBox, { backgroundColor: colors.shopBg }]}>
                  <Ionicons name="wallet" size={20} color={colors.shop} />
                </View>
                <Text style={[styles.summaryValue, { color: colors.shop }]}>
                  {stats.totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                </Text>
                <Text style={styles.summaryLabel}>Total Est.</Text>
              </View>
            </View>

            <View style={styles.actionRow}>
              <SearchBar
                placeholder="Buscar listas..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                containerStyle={{ flex: 1, marginRight: spacing.md }}
              />
              <TouchableOpacity
                style={styles.addButtonSmall}
                onPress={() => setShowCreate(true)}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={32} color="#FFF" />
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => (
            <ListCard 
                item={item} 
                isSelected={selectedIds.includes(item.id)}
                isSelectionMode={isSelectionMode}
                onPress={() => {
                    if (isSelectionMode) toggleSelection(item.id);
                    else router.push({ pathname: '/shopping/[listId]', params: { listId: item.id.toString() } });
                }}
                onLongPress={() => toggleSelection(item.id)}
            />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="cart-outline"
            title="Nenhuma lista ativa"
            description="Crie uma nova lista para começar suas compras"
          />
        }
        refreshing={isLoading}
        onRefresh={loadActiveLists}
      />
      
      <CreateListSheet
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={async (name) => {
          const newList = await createList(name);
          if (newList) {
            setShowCreate(false);
            router.push({ pathname: '/shopping/[listId]', params: { listId: newList.id.toString() } });
          }
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    paddingBottom: 150,
  },
  pageHeader: {
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.xs,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  pageDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: spacing.md,
    flexDirection: 'row',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  summaryIconBox: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  summaryDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  addButtonSmall: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.shop,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shop,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.shopBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  cardTitleWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  cardMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
  },
  chevronWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBarWrap: {
    height: 6,
    backgroundColor: colors.bgSecondary,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.shop,
    borderRadius: 3,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textTertiary,
  },
});
