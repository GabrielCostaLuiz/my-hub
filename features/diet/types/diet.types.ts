// ─── Diet Types ─────────────────────────────────────────────────

import type { dietProfile, macroAdjustments, weightRecords, mealPlans, meals, mealFoods, mealConsumptionLog } from '@/core/db/schema';

// Inferred from Drizzle schema
export type DietProfile = typeof dietProfile.$inferSelect;
export type DietProfileInsert = typeof dietProfile.$inferInsert;

export type MacroAdjustment = typeof macroAdjustments.$inferSelect;
export type MacroAdjustmentInsert = typeof macroAdjustments.$inferInsert;

export type WeightRecord = typeof weightRecords.$inferSelect;
export type WeightRecordInsert = typeof weightRecords.$inferInsert;

export type MealPlan = typeof mealPlans.$inferSelect;
export type MealPlanInsert = typeof mealPlans.$inferInsert;

export type Meal = typeof meals.$inferSelect;
export type MealInsert = typeof meals.$inferInsert;

export type MealFood = typeof mealFoods.$inferSelect;
export type MealFoodInsert = typeof mealFoods.$inferInsert;

export type MealConsumption = typeof mealConsumptionLog.$inferSelect;

// Input types for store actions
export interface CreateDietProfileInput {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
}

export interface AdjustMacrosInput {
  proteinG?: number;
  fatG?: number;
  carbsG?: number;
  targetCalories?: number;
  reason?: string;
}

export interface StockDeduction {
  productId: number;
  productName: string;
  amount: number;
  unit: string;
}

export type WeightTrend = 'gaining' | 'losing' | 'stable' | 'insufficient';
