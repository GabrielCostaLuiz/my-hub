import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '@/core/theme/theme';
import { ScreenContainer } from '@/core/components/ScreenContainer';

export default function WorkoutHistoryScreen() {
  return (
    <ScreenContainer backgroundColor={colors.surface}>
      <View style={styles.content}>
        <Ionicons name="time-outline" size={48} color={colors.workout} />
        <Text style={styles.title}>Histórico de Treinos</Text>
        <Text style={styles.subtitle}>Em breve — Módulo Treino</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
