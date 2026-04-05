// ─── Custom TextInput ───────────────────────────────────────────
// Shared input wrapper with consistent styling and error support.

import React from 'react';
import { View, Text, TextInput as RNTextInput, type TextInputProps } from 'react-native';
import { colors, radius, spacing, fontSize } from '@/core/theme/theme';

interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function AppTextInput({ label, error, style, ...props }: AppTextInputProps) {
  return (
    <View className="mb-4">
      {label && (
        <Text
          className="font-semibold mb-1.5"
          style={{ color: colors.textPrimary, fontSize: fontSize.sm }}
        >
          {label}
        </Text>
      )}
      <RNTextInput
        placeholderTextColor={colors.textTertiary}
        className="px-4 py-3 rounded-lg"
        style={[
          {
            backgroundColor: colors.bgSecondary,
            color: colors.textPrimary,
            fontSize: fontSize.md,
            borderRadius: radius.lg,
            borderWidth: error ? 1.5 : 0,
            borderColor: error ? colors.danger : 'transparent',
          },
          style,
        ]}
        {...props}
      />
      {error && (
        <Text className="mt-1" style={{ color: colors.danger, fontSize: fontSize.xs }}>
          {error}
        </Text>
      )}
    </View>
  );
}
