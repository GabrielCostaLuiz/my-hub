import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

export default function ActiveSessionModal() {
  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.surface }}>
      <Ionicons name="barbell" size={48} color={colors.workout} />
      <Text className="text-xl font-bold mt-4" style={{ color: colors.textPrimary }}>Sessão Ativa</Text>
      <Text className="text-sm mt-2" style={{ color: colors.textSecondary }}>Em breve — Módulo Treino</Text>
    </View>
  );
}
