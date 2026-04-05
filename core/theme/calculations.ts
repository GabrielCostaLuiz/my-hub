// ─── Macro Calculation Logic ────────────────────────────────────
// Reference: docs/ARCHITECTURE.md — always use these exact formulas.
// Priority order: Protein → Fat → Carbs (carbs absorb remaining).

export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
} as const;

export const GOAL_MULTIPLIERS = {
  lose: 0.85,
  maintain: 1.0,
  gain: 1.15,
} as const;

export type ActivityLevel = keyof typeof ACTIVITY_MULTIPLIERS;
export type Goal = keyof typeof GOAL_MULTIPLIERS;
export type Sex = 'male' | 'female';

export interface MacroResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/**
 * Harris-Benedict Revised formula for BMR
 */
export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  if (sex === 'male') {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

/**
 * Full macro calculation pipeline.
 * Order is strict: Protein (2g/kg) → Fat (1g/kg) → Carbs (absorb remaining).
 */
export function calculateMacros(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  activityLevel: ActivityLevel,
  goal: Goal
): MacroResult {
  const bmr = calculateBMR(weightKg, heightCm, age, sex);
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];
  const targetCalories = tdee * GOAL_MULTIPLIERS[goal];

  // Priority order — never change this
  const proteinG = weightKg * 2;
  const fatG = weightKg * 1;

  const proteinKcal = proteinG * 4;
  const fatKcal = fatG * 9;
  const remainingKcal = targetCalories - proteinKcal - fatKcal;
  const carbsG = remainingKcal / 4;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories: Math.round(targetCalories),
    proteinG: Math.round(proteinG),
    fatG: Math.round(fatG),
    carbsG: Math.round(carbsG),
  };
}
