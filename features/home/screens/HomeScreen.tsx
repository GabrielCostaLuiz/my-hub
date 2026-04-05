// ─── Home Screen ────────────────────────────────────────────────
// Dashboard with bento grid layout (adapted from Stitch mockup).
// Light mode only. Shows summary cards from all 4 modules.

import React from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { HeroCard } from '../components/HeroCard';
import { DietSummaryCard } from '../components/DietSummaryCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { BillsCard } from '../components/BillsCard';
import { ShoppingCard } from '../components/ShoppingCard';
import { TasksNotesCard } from '../components/TasksNotesCard';

import { useShoppingStore } from '@/features/shopping/stores/shoppingStore';
import { useDietStore } from '@/features/diet/stores/dietStore';
import { useHomeStore } from '../stores/homeStore';

export default function HomeScreen() {
  const { loadActiveLists, loadCatalog } = useShoppingStore();
  const { loadProfile } = useDietStore();
  const { loadTaskLists, loadNotes } = useHomeStore();

  const handleRefresh = async () => {
    await Promise.all([
        loadActiveLists(),
        loadCatalog(),
        loadProfile(),
        loadTaskLists(),
        loadNotes()
    ]);
  };

  return (
    <ScreenContainer withSafeTop={false}>
      {/* Header handled manually with inset in HomeScreen due to specific design */}
      <Header onRefresh={handleRefresh} />

      {/* Content */}
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 120, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <TasksNotesCard />
        <DietSummaryCard />
        <WorkoutCard />

        {/* Bills + Shopping side by side on larger screens, stacked on mobile */}
        <View className="gap-4">
          <BillsCard />
          <ShoppingCard />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function Header({ onRefresh }: { onRefresh: () => void }) {
  const insets = useSafeAreaInsets();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Bom dia';
    if (hour >= 12 && hour < 18) return 'Boa tarde';
    if (hour >= 18 && hour <= 23) return 'Boa noite';
    return 'Boa madrugada';
  };

  return (
    <View
      className="flex-row items-center justify-between px-6 pb-4"
      style={{ paddingTop: insets.top + 12 }}
    >
      <View className="flex-row items-center gap-3">
        <View
          className="w-10 h-10 rounded-full items-center justify-center"
          style={{ backgroundColor: colors.primaryContainer }}
        >
          <Ionicons name="person" size={20} color="#FFF" />
        </View>
        <Text className="text-xl font-bold tracking-tight" style={{ color: colors.textPrimary }}>
          {getGreeting()}, Gabriel
        </Text>
      </View>
      <TouchableOpacity
        className="w-10 h-10 items-center justify-center rounded-full"
        style={{ backgroundColor: colors.bgSecondary }}
        onPress={onRefresh}
      >
        <Ionicons name="refresh" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

import { useSafeAreaInsets } from 'react-native-safe-area-context';
