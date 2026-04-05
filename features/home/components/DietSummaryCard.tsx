// ─── Diet Summary Card ──────────────────────────────────────────
// Shows macro progress, calories, and current weight.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

function MacroBar({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const pct = Math.min((current / target) * 100, 100);
  return (
    <View className="flex-1">
      <View className="flex-row justify-between mb-1">
        <Text className="text-[9px] font-bold uppercase tracking-[1.5px] text-white/40">
          {label}
        </Text>
        <Text className="text-[10px] font-bold text-white/80">
          {current}g / {target}g
        </Text>
      </View>
      <View className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <View className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </View>
    </View>
  );
}

export function DietSummaryCard() {
  const router = useRouter();

  // TODO: Pull from dietStore once Diet module is active
  const protein = { current: 140, target: 160 };
  const carbs = { current: 210, target: 210 };
  const fat = { current: 52, target: 65 };
  const calories = { current: 1850, target: 2200 };
  const weight = { current: 82.4, change: -0.5 };

  return (
    <View className="rounded-2xl overflow-hidden" style={{ backgroundColor: colors.inverseSurface }}>
      <View className="p-5">
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <Text className="text-base font-bold text-white">Dieta</Text>
          <Ionicons name="nutrition" size={20} color={colors.diet} />
        </View>

        <Text className="text-[10px] font-bold uppercase tracking-[2px] text-white/50 mb-0.5">
          ÚLTIMA REFEIÇÃO
        </Text>
        <Text className="text-lg font-bold text-white mb-4">Almoço Fit</Text>

        {/* Macro bars */}
        <View className="flex-row gap-5 mb-5">
          <MacroBar label="Protein" current={protein.current} target={protein.target} color={colors.diet} />
          <MacroBar label="Carbs" current={carbs.current} target={carbs.target} color={colors.diet} />
        </View>

        {/* Calories + Fat */}
        <View className="flex-row items-end justify-between mb-5">
          <View>
            <Text className="text-[36px] font-extrabold tracking-tighter text-white leading-none">
              {calories.current}
            </Text>
            <Text className="text-xs font-medium text-white/40 mt-0.5">
              / {calories.target} KCAL
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-[9px] font-bold uppercase tracking-[1.5px] text-white/40">
              Gordura
            </Text>
            <Text className="text-sm font-bold text-white">
              {fat.current}g / {fat.target}g
            </Text>
          </View>
        </View>

        {/* Weight section */}
        <View className="border-t pt-4 flex-row items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <View>
            <Text className="text-[9px] font-bold uppercase tracking-[1.5px] text-white/40 mb-1">
              Peso Atual
            </Text>
            <View className="flex-row items-baseline gap-1">
              <Text className="text-2xl font-extrabold text-white">{weight.current}</Text>
              <Text className="text-sm font-bold text-white/40">kg</Text>
              <View className="flex-row items-center ml-2 px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <Ionicons name="arrow-down" size={10} color={colors.diet} />
                <Text style={{ fontSize: 10, fontWeight: '700', color: colors.diet, marginLeft: 2 }}>
                  {Math.abs(weight.change)}kg esta semana
                </Text>
              </View>
            </View>
          </View>
          <View className="flex-row items-center gap-1">
            <Ionicons name="checkmark-circle" size={16} color={colors.diet} />
            <Text className="text-xs font-medium" style={{ color: colors.diet }}>
              Meta em dia
            </Text>
          </View>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => router.push('/diet')}
          className="mt-5 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
          style={{ backgroundColor: colors.diet }}
          activeOpacity={0.85}
        >
          <Text className="font-bold text-white text-sm">Registrar Refeição</Text>
          <Ionicons name="add-circle" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
