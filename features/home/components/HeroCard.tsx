// ─── Hero Card ──────────────────────────────────────────────────
// "Resumo da Manhã" gradient card with progress indicator.

import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function HeroCard() {
  // TODO: Compute from stores once modules are active
  const completed = 12;
  const total = 15;
  const percentage = Math.round((completed / total) * 100);

  return (
    <View
      className="rounded-2xl overflow-hidden"
      style={{ backgroundColor: '#006A61' }}
    >
      {/* Gradient overlay via absolute positioned light circle */}
      <View className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full opacity-10 bg-white" />

      <View className="p-6 pb-7">
        <Text className="text-[10px] font-bold uppercase tracking-[3px] text-white/60 mb-2">
          RESUMO DA MANHÃ
        </Text>
        <Text className="text-3xl font-extrabold tracking-tight text-white mb-4 leading-tight">
          Seu Dia,{'\n'}Composto
        </Text>

        {/* Stat pill */}
        <View className="flex-row items-center self-start px-4 py-2 rounded-full mb-6"
          style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
        >
          <Ionicons name="trending-up" size={14} color="rgba(255,255,255,0.9)" />
          <Text className="text-xs font-semibold text-white/90 ml-2">
            {percentage}% dos objetivos atingidos
          </Text>
        </View>

        {/* Progress bar */}
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-[10px] font-bold uppercase tracking-[2px] text-white/60">
            PROGRESSO TOTAL
          </Text>
          <Text className="text-xs font-bold text-white">
            {completed} / {total}
          </Text>
        </View>
        <View className="h-2.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
          <View
            className="h-full rounded-full"
            style={{
              width: `${percentage}%`,
              backgroundColor: '#FFFFFF',
              shadowColor: '#FFF',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
            }}
          />
        </View>
      </View>
    </View>
  );
}
