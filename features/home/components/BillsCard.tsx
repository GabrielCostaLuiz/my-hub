// ─── Bills Card ─────────────────────────────────────────────────
// Shows pending bills count and next due date.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

export function BillsCard() {
  const router = useRouter();

  // TODO: Pull from billsStore once module is active
  const pendingCount = 3;
  const nextDueDays = 2;

  return (
    <View className="rounded-2xl overflow-hidden" style={{ backgroundColor: colors.inverseSurface }}>
      <View className="p-5">
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <Text className="text-base font-bold text-white">Contas</Text>
          <Ionicons name="wallet" size={20} color={colors.bills} />
        </View>

        <Text className="text-[10px] font-bold uppercase tracking-[2px] text-white/50 mb-0.5">
          CONTAS PENDENTES
        </Text>
        <Text className="text-lg font-bold text-white mb-2">
          {pendingCount < 10 ? `0${pendingCount}` : pendingCount} Contas este mês
        </Text>

        <View className="flex-row items-center gap-1.5">
          <Ionicons name="calendar-outline" size={14} color={colors.bills} />
          <Text className="text-xs font-medium" style={{ color: colors.bills }}>
            Vencimento em {nextDueDays} dias
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => router.push('/bills')}
          className="mt-5 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
          style={{ backgroundColor: colors.bills }}
          activeOpacity={0.85}
        >
          <Text className="font-bold text-white text-sm">Pagar Contas</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
