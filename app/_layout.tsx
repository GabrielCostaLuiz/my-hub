// ─── Root Layout ────────────────────────────────────────────────
// Initializes DB, runs Drizzle migrations, renders ActiveSessionBanner.

import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { db } from '@/core/db/client';
import { initFactory } from '@/core/db/factory';
import { ActiveSessionBanner } from '@/core/components/ActiveSessionBanner';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { colors } from '@/core/theme/theme';
import migrations from '@/drizzle/migrations';

import '../global.css';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (success) {
      // Initialize the repository factory once DB is ready
      initFactory(db);
      setIsReady(true);
    }
  }, [success]);

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.surface }]}>
        <Text style={[styles.errorTitle, { color: colors.danger }]}>
          Erro no banco de dados
        </Text>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>
          {error.message}
        </Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={[styles.center, { backgroundColor: colors.surface }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Preparando MyHub...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="dark" />
        <ActiveSessionBanner />
        <BottomSheetModalProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.surface },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="(modals)"
              options={{ presentation: 'modal' }}
            />
          </Stack>
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 14,
    marginTop: 8,
  },
  loadingText: {
    fontSize: 14,
    marginTop: 16,
  },
});
