import React, { useEffect, useState, useMemo } from 'react';
import { SectionList, StyleSheet, View, Text, TouchableOpacity, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@/core/theme/theme';
import { SearchBar } from '@/core/components/SearchBar';
import { EmptyState } from '@/core/components/EmptyState';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useShoppingStore } from '../stores/shoppingStore';
import { ProductCard } from '../components/ProductCard';
import { AddProductSheet } from '../components/AddProductSheet';
import { ProductDetailSheet } from '../components/ProductDetailSheet';
import type { Product, ProductWithPrices } from '../types/shopping.types';

export function CatalogScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const { catalog, loadCatalog, categories, isLoading } = useShoppingStore();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  
  // Selection mode
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const isSelectionMode = selectedIds.length > 0;

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleProductPress = (product: Product) => {
    if (isSelectionMode) {
      toggleSelection(product.id);
      return;
    }
    setSelectedProduct(product);
    setShowDetail(true);
  };

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleLongPress = (id: number) => {
    if (!isSelectionMode) {
      toggleSelection(id);
    }
  };

  const { deleteMultipleProducts } = useShoppingStore();

  const handleBulkDelete = () => {
    Alert.alert('Excluir Produtos', `Deseja excluir ${selectedIds.length} produtos permanentemente?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: async () => {
            await deleteMultipleProducts(selectedIds);
            setSelectedIds([]);
        }}
    ]);
  };

  const stats = useMemo(() => {
    const total = catalog.length;
    const catCount = new Set(catalog.map(p => p.category)).size;
    const lowStock = catalog.filter(p => (p.stockQuantity ?? 0) <= (p.lowStockThreshold || 0)).length;
    return { total, catCount, lowStock };
  }, [catalog]);

  const allCategories = useMemo(() => ['Todos', ...categories], [categories]);

  const sections = useMemo(() => {
    const filtered = catalog.filter(p => {
      const matchesSearch = !search.trim() || 
        p.name.toLowerCase().includes(search.toLowerCase()) || 
        p.category?.toLowerCase().includes(search.toLowerCase());
      
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });

    const groups: Record<string, ProductWithPrices[]> = {};
    filtered.forEach(p => {
      const cat = p.category || 'Sem Categoria';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(p);
    });

    return Object.entries(groups).map(([title, data]) => ({
      title,
      data: data.sort((a, b) => a.name.localeCompare(b.name)),
    })).sort((a, b) => {
      if (a.title === 'Sem Categoria') return 1;
      if (b.title === 'Sem Categoria') return -1;
      return a.title.localeCompare(b.title);
    });
  }, [catalog, search, selectedCategory]);

  const handleEdit = () => {
    setShowDetail(false);
    setEditProduct(selectedProduct);
    setShowAdd(true);
  };

  return (
    <ScreenContainer backgroundColor={colors.bgSecondary}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <>
            <View style={styles.pageHeader}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                    <Text style={styles.pageTitle}>{isSelectionMode ? 'Selecionados' : 'Catálogo'}</Text>
                    <Text style={styles.pageDesc}>
                        {isSelectionMode ? `${selectedIds.length} itens marcados` : 'Gerencie seus itens em estoque'}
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
                  <Ionicons name="cube-outline" size={20} color={colors.shop} />
                </View>
                <Text style={styles.summaryValue}>{stats.total}</Text>
                <Text style={styles.summaryLabel}>Produtos</Text>
              </View>
              <View style={[styles.summaryItem, styles.summaryDivider]}>
                <View style={[styles.summaryIconBox, { backgroundColor: colors.bgTertiary }]}>
                  <Ionicons name="grid-outline" size={20} color={colors.textSecondary} />
                </View>
                <Text style={styles.summaryValue}>{stats.catCount}</Text>
                <Text style={styles.summaryLabel}>Categorias</Text>
              </View>
              <View style={styles.summaryItem}>
                <View style={[styles.summaryIconBox, { backgroundColor: stats.lowStock > 0 ? '#FFE0E0' : colors.bgTertiary }]}>
                  <Ionicons name="warning-outline" size={20} color={stats.lowStock > 0 ? '#BA1A1A' : colors.textSecondary} />
                </View>
                <Text style={[styles.summaryValue, stats.lowStock > 0 && { color: '#BA1A1A' }]}>
                  {stats.lowStock}
                </Text>
                <Text style={styles.summaryLabel}>Estoque Baixo</Text>
              </View>
            </View>

            <View style={styles.filtersWrap}>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={allCategories}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.filtersContent}
                renderItem={({ item }) => {
                  const isActive = selectedCategory === item;
                  return (
                    <TouchableOpacity
                      onPress={() => setSelectedCategory(item)}
                      style={[
                        styles.filterBadge,
                        isActive && styles.filterBadgeActive
                      ]}
                    >
                      <Text style={[
                        styles.filterText,
                        isActive && styles.filterTextActive
                      ]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>

            <View style={styles.actionRow}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar no catálogo..."
                containerStyle={{ flex: 1, marginRight: spacing.md }}
              />
              <TouchableOpacity 
                style={styles.addButtonSmall}
                onPress={() => { setEditProduct(null); setShowAdd(true); }}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={32} color="#FFF" />
              </TouchableOpacity>
            </View>
          </>
        }
        renderSectionHeader={({ section: { title, data } }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIndicator} />
              <Text style={styles.sectionTitle}>{title}</Text>
            </View>
            <Text style={styles.sectionCount}>{data.length} ITENS</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => handleProductPress(item)}
            onLongPress={() => handleLongPress(item.id)}
            selected={selectedIds.includes(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title="Catálogo vazio"
            description="Nenhum produto encontrado"
          />
        }
        refreshing={isLoading}
        onRefresh={loadCatalog}
      />

      <AddProductSheet
        isOpen={showAdd}
        onClose={() => { setShowAdd(false); setEditProduct(null); }}
        editProduct={editProduct}
      />

      <ProductDetailSheet
        isOpen={showDetail}
        onClose={() => { setShowDetail(false); setSelectedProduct(null); }}
        product={selectedProduct}
        onEdit={handleEdit}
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
    borderRadius:12,
    backgroundColor: colors.shop,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shop,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  filtersWrap: {
    marginBottom: spacing.lg,
    marginHorizontal: -spacing.lg, // Bleed to edges
  },
  filtersContent: {
    paddingHorizontal: spacing.lg,
    gap: 10,
  },
  filterBadge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBadgeActive: {
    backgroundColor: colors.shop,
    borderColor: colors.shop,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionIndicator: {
    width: 4,
    height: 24,
    backgroundColor: colors.shop,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sectionCount: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textTertiary,
    letterSpacing: 1,
  },
});
