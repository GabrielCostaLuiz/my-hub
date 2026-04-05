// ─── Workout Card ───────────────────────────────────────────────
// Shows today's planned workout with CTA to start session.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

export function WorkoutCard() {
  const router = useRouter();

  // TODO: Pull from workoutStore once module is active
  const todayRoutine = 'Treino A - Peito e Tríceps';
  const estimatedMinutes = 45;

  return (
    <View className="rounded-2xl overflow-hidden" style={{ backgroundColor: colors.inverseSurface }}>
      <View className="p-5">
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <Text className="text-base font-bold text-white">Treino</Text>
          <Ionicons name="barbell" size={20} color={colors.workout} />
        </View>

        <Text className="text-[10px] font-bold uppercase tracking-[2px] text-white/50 mb-0.5">
          PROGRAMADO PARA HOJE
        </Text>
        <Text className="text-lg font-bold text-white mb-2">{todayRoutine}</Text>

        <View className="flex-row items-center gap-1.5">
          <Ionicons name="time-outline" size={14} color={colors.workout} />
          <Text className="text-xs font-medium" style={{ color: colors.workout }}>
            {estimatedMinutes} min previstos
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => router.push('/workout')}
          className="mt-5 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
          style={{ backgroundColor: colors.workout }}
          activeOpacity={0.85}
        >
          <Text className="font-bold text-white text-sm">Iniciar Treino</Text>
          <Ionicons name="play" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
