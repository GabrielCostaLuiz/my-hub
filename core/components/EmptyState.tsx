// ─── Empty State ────────────────────────────────────────────────
// Reusable empty state for lists and screens with no data.

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = 'file-tray-outline', title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <Ionicons name={icon} size={48} color={colors.textTertiary} />
      <Text className="text-lg font-bold mt-4 text-center" style={{ color: colors.textPrimary }}>
        {title}
      </Text>
      {description && (
        <Text className="text-sm text-center mt-2" style={{ color: colors.textSecondary }}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className="mt-6 px-6 py-3 rounded-xl"
          style={{ backgroundColor: colors.accent }}
        >
          <Text className="text-white font-bold text-sm">{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
