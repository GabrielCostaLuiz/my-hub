// ─── Compare Screen ─────────────────────────────────────────────
// Tab: "Preços" — price comparison across products and markets.

import React, { useEffect, useState, useMemo } from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import { colors, spacing } from '@/core/theme/theme';
import { SearchBar } from '@/core/components/SearchBar';
import { EmptyState } from '@/core/components/EmptyState';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useShoppingStore } from '../stores/shoppingStore';
import { PriceCompareCard } from '../components/PriceCompareCard';
import { getFactory } from '@/core/db/factory';
import type { Product, ProductMarketPrice } from '../types/shopping.types';

interface CompareItem {
  product: Product;
  marketPrices: ProductMarketPrice[];
  history: { avg: number; min: number; max: number; count: number } | null;
}

export function CompareScreen() {
  const { catalog, loadCatalog, isLoading } = useShoppingStore();
  const [search, setSearch] = useState('');
  const [compareData, setCompareData] = useState<CompareItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    loadCompareData();
  }, [catalog]);

  const loadCompareData = async () => {
    if (catalog.length === 0) return;
    setLoading(true);
    try {
      const repo = getFactory().createShoppingRepository();
      const productsWithPrices = await repo.getProductsWithMarketPrices();

      const data: CompareItem[] = [];
      for (const p of productsWithPrices) {
        const purchaseHistory = await repo.getPurchaseHistoryForProduct(p.id);
        let history = null;
        if (purchaseHistory.length > 0) {
          const prices = purchaseHistory.map(h => h.price);
          history = {
            avg: prices.reduce((a, b) => a + b, 0) / prices.length,
            min: Math.min(...prices),
            max: Math.max(...prices),
            count: prices.length,
          };
        }
        data.push({ product: p, marketPrices: p.marketPrices, history });
      }
      setCompareData(data);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return compareData;
    const q = search.toLowerCase();
    return compareData.filter(
      d => d.product.name.toLowerCase().includes(q) ||
           d.product.category?.toLowerCase().includes(q)
    );
  }, [compareData, search]);

  return (
    <ScreenContainer backgroundColor={colors.bgSecondary}>
      <View style={styles.searchWrap}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Preços</Text>
          <Text style={styles.pageDesc}>Compare preços através de listas</Text>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar produto..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.product.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <PriceCompareCard
            product={item.product}
            marketPrices={item.marketPrices}
            purchaseHistory={item.history ?? undefined}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="swap-horizontal-outline"
            title="Sem dados para comparar"
            description="Adicione produtos e preços de mercado no catálogo"
          />
        }
        refreshing={loading || isLoading}
        onRefresh={loadCompareData}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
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
  list: {
    padding: spacing.lg,
    paddingBottom: 120,
  },
});
