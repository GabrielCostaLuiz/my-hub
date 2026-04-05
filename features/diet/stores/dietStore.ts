// ─── Diet Store ─────────────────────────────────────────────────
// Facade: UI → Store Action → Repository → Drizzle → SQLite

import { create } from 'zustand';
import type { DietProfile, MacroAdjustment, WeightRecord, MealPlan, Meal, CreateDietProfileInput, AdjustMacrosInput, StockDeduction } from '../types/diet.types';

interface DietState {
  profile: DietProfile | null;
  adjustments: MacroAdjustment[];
  weightRecords: WeightRecord[];
  activePlan: MealPlan | null;
  meals: Meal[];
  isLoading: boolean;

  // Actions
  loadProfile: () => Promise<void>;
  saveProfile: (data: CreateDietProfileInput) => Promise<void>;
  applyAdjustment: (data: AdjustMacrosInput) => Promise<void>;
  restoreOriginal: () => Promise<void>;
  restoreAdjustment: (adjustmentId: number) => Promise<void>;
  logWeight: (kg: number) => Promise<void>;
  loadActivePlan: () => Promise<void>;
  consumeMeal: (mealId: number, deductions: StockDeduction[]) => Promise<void>;
}

export const useDietStore = create<DietState>((set) => ({
  profile: null,
  adjustments: [],
  weightRecords: [],
  activePlan: null,
  meals: [],
  isLoading: false,

  loadProfile: async () => {
    // TODO: Implement in Diet module phase
    set({ isLoading: false });
  },
  saveProfile: async (_data) => {
    // TODO: Implement in Diet module phase
  },
  applyAdjustment: async (_data) => {
    // TODO: Implement in Diet module phase
  },
  restoreOriginal: async () => {
    // TODO: Implement in Diet module phase
  },
  restoreAdjustment: async (_adjustmentId) => {
    // TODO: Implement in Diet module phase
  },
  logWeight: async (_kg) => {
    // TODO: Implement in Diet module phase
  },
  loadActivePlan: async () => {
    // TODO: Implement in Diet module phase
  },
  consumeMeal: async (_mealId, _deductions) => {
    // TODO: Implement in Diet module phase
  },
}));
