import React from 'react';
import { View, ViewStyle, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/core/theme/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  backgroundColor?: string;
  withSafeTop?: boolean;
  withSafeBottom?: boolean;
}

/**
 * Global component for all screens to handle Safe Area Insets automatically.
 * Light mode theme by default.
 */
export function ScreenContainer({
  children,
  style,
  backgroundColor = colors.bgSecondary,
  withSafeTop = true,
  withSafeBottom = true,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          paddingTop: withSafeTop ? insets.top : 0,
          paddingBottom: withSafeBottom ? insets.bottom : 0,
        },
        style,
      ]}
    >
      <StatusBar barStyle="dark-content" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
