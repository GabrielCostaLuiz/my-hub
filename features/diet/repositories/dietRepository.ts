// ─── Diet Repository ────────────────────────────────────────────

import { eq, desc } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { dietProfile, macroAdjustments, weightRecords, mealPlans, meals, mealFoods, mealConsumptionLog } from '@/core/db/schema';
import type { DrizzleDB } from '@/core/db/client';
import type { DietProfile, MacroAdjustment, WeightRecord, MealPlan, Meal, MealFood } from '../types/diet.types';

export class DietRepository extends BaseRepository<typeof dietProfile> {
  constructor(db: DrizzleDB) {
    super(db, dietProfile);
  }

  /** Returns the most recent profile (there should only be one) */
  async getActiveProfile(): Promise<DietProfile | undefined> {
    const result = await this.db
      .select()
      .from(dietProfile)
      .orderBy(desc(dietProfile.id))
      .limit(1);
    return result[0];
  }

  /** Get all macro adjustments for a profile */
  async getAdjustments(profileId: number): Promise<MacroAdjustment[]> {
    return this.db
      .select()
      .from(macroAdjustments)
      .where(eq(macroAdjustments.profileId, profileId))
      .orderBy(desc(macroAdjustments.createdAt));
  }

  /** Get weight records ordered by date */
  async getWeightHistory(): Promise<WeightRecord[]> {
    return this.db
      .select()
      .from(weightRecords)
      .orderBy(desc(weightRecords.recordedAt));
  }

  /** Get latest weight */
  async getLatestWeight(): Promise<WeightRecord | undefined> {
    const result = await this.db
      .select()
      .from(weightRecords)
      .orderBy(desc(weightRecords.recordedAt))
      .limit(1);
    return result[0];
  }

  /** Get the active meal plan */
  async getActivePlan(): Promise<MealPlan | undefined> {
    const result = await this.db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.isActive, 1))
      .limit(1);
    return result[0];
  }

  /** Get meals for a plan */
  async getMealsForPlan(planId: number): Promise<Meal[]> {
    return this.db
      .select()
      .from(meals)
      .where(eq(meals.planId, planId))
      .orderBy(meals.sortOrder);
  }

  /** Get foods for a meal */
  async getFoodsForMeal(mealId: number): Promise<MealFood[]> {
    return this.db
      .select()
      .from(mealFoods)
      .where(eq(mealFoods.mealId, mealId))
      .orderBy(mealFoods.sortOrder);
  }

  /** Count meals consumed today */
  async getMealsConsumedToday(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const result = await this.db
      .select()
      .from(mealConsumptionLog)
      .where(eq(mealConsumptionLog.consumedAt, today));
    // Note: This is a simplified check; real impl will use date range
    return result.length;
  }
}
