// ─── History Screen ─────────────────────────────────────────────
// Tab: "Histórico" — finalized lists with clone option.

import React, { useEffect, useMemo, useState } from 'react';
import { SectionList, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, spacing, fontSize } from '@/core/theme/theme';
import { EmptyState } from '@/core/components/EmptyState';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useShoppingStore } from '../stores/shoppingStore';
import { ShoppingListCard } from '../components/ShoppingListCard';

export function HistoryScreen() {
  const router = useRouter();
  const { finalizedLists, loadFinalizedLists, cloneList, isLoading } = useShoppingStore();

  useEffect(() => {
    loadFinalizedLists();
  }, []);

  const handleClone = async (listId: number) => {
    const newList = await cloneList(listId);
    if (newList) {
      router.push(`/shopping/${newList.id}`);
    }
  };

  const [searchDate, setSearchDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const sections = useMemo(() => {
    const groups: Record<string, typeof finalizedLists> = {};
    for (const list of finalizedLists) {
      const dateStr = list.finalizedAt ? new Date(list.finalizedAt).toLocaleDateString('pt-BR') : new Date(list.createdAt).toLocaleDateString('pt-BR');
      if (!groups[dateStr]) groups[dateStr] = [];
      groups[dateStr].push(list);
    }
    
    // Filter by selected date
    const queryDateStr = searchDate ? searchDate.toLocaleDateString('pt-BR') : null;
    
    return Object.entries(groups)
      .filter(([title]) => {
        if (!queryDateStr) return true;
        return title === queryDateStr;
      })
      .map(([title, data]) => ({
        title,
        data,
      }));
  }, [finalizedLists, searchDate]);

  return (
    <ScreenContainer backgroundColor={colors.bgSecondary}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <View style={styles.pageHeader}>
              <Text style={styles.pageTitle}>Histórico</Text>
              <Text style={styles.pageDesc}>Suas compras anteriores</Text>
            </View>
            
            <View style={styles.filterContainer}>
              <TouchableOpacity
                style={styles.datePickerBtn}
                activeOpacity={0.7}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color={searchDate ? colors.textPrimary : colors.textTertiary} />
                <Text style={[styles.datePickerText, !searchDate && { color: colors.textTertiary }]}>
                  {searchDate ? searchDate.toLocaleDateString('pt-BR') : 'Filtrar por data...'}
                </Text>
              </TouchableOpacity>
              
              {searchDate && (
                <TouchableOpacity
                  style={styles.clearDateBtn}
                  onPress={() => setSearchDate(null)}
                >
                  <Ionicons name="close-circle" size={24} color={colors.textTertiary} />
                </TouchableOpacity>
              )}
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={searchDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowDatePicker(false);
                  if (date) setSearchDate(date);
                }}
              />
            )}
          </>
        }
        renderItem={({ item }) => (
          <ShoppingListCard
            list={item}
            onPress={() => router.push(`/shopping/${item.id}`)}
            onClone={() => handleClone(item.id)}
          />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="Nenhuma compra finalizada"
            description="Suas compras finalizadas aparecerão aqui"
          />
        }
        refreshing={isLoading}
        onRefresh={loadFinalizedLists}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    paddingBottom: 120,
  },
  pageHeader: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  pageDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  sectionHeader: {
    paddingVertical: spacing.sm,
    backgroundColor: colors.bgSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
    gap: 8,
  },
  datePickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  datePickerText: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  clearDateBtn: {
    padding: 8,
  },
});
