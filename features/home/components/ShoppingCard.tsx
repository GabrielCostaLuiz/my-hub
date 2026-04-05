// ─── Shopping Card ──────────────────────────────────────────────
// Shows low stock items and link to shopping lists.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

import { useShoppingStore } from '@/features/shopping/stores/shoppingStore';

export function ShoppingCard() {
  const router = useRouter();
  const { catalog, loadCatalog } = useShoppingStore();

  React.useEffect(() => {
    loadCatalog();
  }, []);

  const lowStockItems = catalog.filter(
    p => p.lowStockThreshold !== null && p.stockQuantity <= p.lowStockThreshold
  );
  
  const lowStockCount = lowStockItems.length;
  const displayCount = lowStockCount < 10 ? `0${lowStockCount}` : lowStockCount;

  return (
    <View className="rounded-2xl overflow-hidden" style={{ backgroundColor: colors.inverseSurface }}>
      <View className="p-5">
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <Text className="text-base font-bold text-white">Compras</Text>
          <Ionicons name="cart" size={20} color={colors.shop} />
        </View>

        <Text className="text-[10px] font-bold uppercase tracking-[2px] text-white/50 mb-0.5">
          ÚLTIMA COMPRA
        </Text>
        <Text className="text-lg font-bold text-white mb-3">
          {displayCount} Itens em falta ou acabando
        </Text>

        <View className="flex-row items-center gap-3 mb-1">
          <View className="flex-row -space-x-2.5">
            {lowStockItems.slice(0, 3).map((item, i) => (
              <View
                key={item.id}
                className="w-9 h-9 rounded-full items-center justify-center border-2 border-slate-900"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  marginLeft: i > 0 ? -10 : 0,
                }}
              >
                <Text className="text-[10px] font-bold text-white">
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            ))}
            {lowStockCount > 3 && (
              <View
                className="w-9 h-9 rounded-full items-center justify-center border-2 border-slate-900"
                style={{
                  backgroundColor: colors.shop + '26',
                  marginLeft: -10,
                }}
              >
                <Text className="text-[10px] font-bold" style={{ color: colors.shop }}>
                  +{lowStockCount - 3}
                </Text>
              </View>
            )}
          </View>

          <View className="flex-row items-center gap-1 ml-1">
            <Ionicons name="alert-circle-outline" size={14} color={colors.shop} />
            <Text className="text-xs font-medium" style={{ color: colors.shop }}>
              Ver itens faltantes
            </Text>
          </View>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => router.push('/shopping')}
          className="mt-5 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
          style={{ backgroundColor: colors.shop }}
          activeOpacity={0.85}
        >
          <Text className="font-bold text-white text-sm">Abrir Lista</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
