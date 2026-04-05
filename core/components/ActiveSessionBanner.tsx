// ─── Active Session Banner ──────────────────────────────────────
// Rendered at root layout level when workoutStore.activeSession is not null.
// Must be visible across all modules.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutStore } from '@/features/workout/stores/workoutStore';
import { colors } from '@/core/theme/theme';

export const BANNER_HEIGHT = 48;

export function ActiveSessionBanner() {
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const router = useRouter();

  if (!activeSession) return null;

  return (
    <TouchableOpacity
      onPress={() => router.push('/(modals)/active-session')}
      activeOpacity={0.8}
      className="flex-row items-center justify-center px-4 py-3"
      style={{ backgroundColor: colors.workout, height: BANNER_HEIGHT }}
    >
      <Ionicons name="play-circle" size={18} color="#FFF" />
      <Text className="text-white font-bold text-sm ml-2">
        Treino em andamento — toque para voltar
      </Text>
    </TouchableOpacity>
  );
}
