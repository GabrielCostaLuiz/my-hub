// ─── Drizzle Schema ─────────────────────────────────────────────
// All 16 tables defined with Drizzle ORM for expo-sqlite.
// Reference: docs/ARCHITECTURE.md

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// ═══════════════════════════════════════════════════════════════
// DIET MODULE
// ═══════════════════════════════════════════════════════════════

export const dietProfile = sqliteTable('diet_profile', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  weightKg: real('weight_kg').notNull(),
  heightCm: real('height_cm').notNull(),
  age: integer('age').notNull(),
  sex: text('sex', { enum: ['male', 'female'] }).notNull(),
  activityLevel: text('activity_level', {
    enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
  }).notNull(),
  goal: text('goal', { enum: ['lose', 'maintain', 'gain'] }).notNull(),
  bmr: real('bmr').notNull(),
  tdee: real('tdee').notNull(),
  targetCalories: real('target_calories').notNull(),
  calcProteinG: real('calc_protein_g').notNull(),
  calcFatG: real('calc_fat_g').notNull(),
  calcCarbsG: real('calc_carbs_g').notNull(),
  adjProteinG: real('adj_protein_g'),
  adjFatG: real('adj_fat_g'),
  adjCarbsG: real('adj_carbs_g'),
  adjTargetCalories: real('adj_target_calories'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const macroAdjustments = sqliteTable('macro_adjustments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  profileId: integer('profile_id')
    .notNull()
    .references(() => dietProfile.id),
  prevProteinG: real('prev_protein_g'),
  prevFatG: real('prev_fat_g'),
  prevCarbsG: real('prev_carbs_g'),
  prevCalories: real('prev_calories'),
  newProteinG: real('new_protein_g'),
  newFatG: real('new_fat_g'),
  newCarbsG: real('new_carbs_g'),
  newCalories: real('new_calories'),
  reason: text('reason'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const weightRecords = sqliteTable('weight_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  weightKg: real('weight_kg').notNull(),
  recordedAt: text('recorded_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const mealPlans = sqliteTable('meal_plans', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  isActive: integer('is_active').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const meals = sqliteTable('meals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  planId: integer('plan_id')
    .notNull()
    .references(() => mealPlans.id),
  title: text('title').notNull(),
  scheduledTime: text('scheduled_time'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const mealFoods = sqliteTable('meal_foods', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  mealId: integer('meal_id')
    .notNull()
    .references(() => meals.id),
  name: text('name').notNull(),
  quantityAmount: real('quantity_amount'),
  quantityUnit: text('quantity_unit'),
  weightGrams: real('weight_grams'),
  notes: text('notes'),
  productId: integer('product_id').references(() => products.id),
  stockDeductAmount: real('stock_deduct_amount'),
  stockDeductUnit: text('stock_deduct_unit'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const mealConsumptionLog = sqliteTable('meal_consumption_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  mealId: integer('meal_id')
    .notNull()
    .references(() => meals.id),
  consumedAt: text('consumed_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const stockDeductionLog = sqliteTable('stock_deduction_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  consumptionLogId: integer('consumption_log_id')
    .notNull()
    .references(() => mealConsumptionLog.id),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  deductedAmount: real('deducted_amount').notNull(),
  unit: text('unit').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// ═══════════════════════════════════════════════════════════════
// SHOPPING MODULE
// ═══════════════════════════════════════════════════════════════

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  category: text('category'),
  stockUnit: text('stock_unit').notNull(),
  stockQuantity: real('stock_quantity').notNull().default(0),
  basePrice: real('base_price'),
  notes: text('notes'),
  lowStockThreshold: real('low_stock_threshold'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const productMarketPrices = sqliteTable('product_market_prices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  marketName: text('market_name').notNull(),
  price: real('price').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const shoppingLists = sqliteTable('shopping_lists', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  status: text('status', { enum: ['active', 'finalized', 'inactive'] })
    .notNull()
    .default('inactive'),
  totalPaid: real('total_paid'),
  notes: text('notes'),
  finalizedAt: text('finalized_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const shoppingListItems = sqliteTable('shopping_list_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  listId: integer('list_id')
    .notNull()
    .references(() => shoppingLists.id),
  productId: integer('product_id').references(() => products.id),
  name: text('name').notNull(),
  quantity: real('quantity').notNull().default(1),
  quantityUnit: text('quantity_unit'),
  referencePrice: real('reference_price'),
  actualPrice: real('actual_price'),
  checked: integer('checked').notNull().default(0),
  purchased: integer('purchased').notNull().default(0),
  notes: text('notes'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// ═══════════════════════════════════════════════════════════════
// HOME MODULE (TASKS & NOTES)
// ═══════════════════════════════════════════════════════════════

export const quickTasks = sqliteTable('quick_tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const quickTaskItems = sqliteTable('quick_task_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => quickTasks.id),
  text: text('text').notNull(),
  completed: integer('completed').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const quickNotes = sqliteTable('quick_notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const stockAdjustments = sqliteTable('stock_adjustments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  prevQuantity: real('prev_quantity').notNull(),
  newQuantity: real('new_quantity').notNull(),
  reason: text('reason'),
  adjustmentType: text('adjustment_type', {
    enum: ['manual', 'purchase', 'consumption'],
  }).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// ═══════════════════════════════════════════════════════════════
// BILLS MODULE
// ═══════════════════════════════════════════════════════════════

export const bills = sqliteTable('bills', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  amount: real('amount').notNull(),
  recurrenceType: text('recurrence_type', {
    enum: ['recurring', 'installment'],
  }).notNull(),
  installmentCount: integer('installment_count'),
  startMonth: text('start_month').notNull(),
  dueDay: integer('due_day'),
  category: text('category'),
  notes: text('notes'),
  isActive: integer('is_active').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const billPayments = sqliteTable('bill_payments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  billId: integer('bill_id')
    .notNull()
    .references(() => bills.id),
  month: text('month').notNull(),
  amountPaid: real('amount_paid'),
  paidAt: text('paid_at'),
  status: text('status', { enum: ['pending', 'paid', 'overdue'] })
    .notNull()
    .default('pending'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// ═══════════════════════════════════════════════════════════════
// WORKOUT MODULE
// ═══════════════════════════════════════════════════════════════

export const workoutRoutines = sqliteTable('workout_routines', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  isArchived: integer('is_archived').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const routineExercises = sqliteTable('routine_exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  routineId: integer('routine_id')
    .notNull()
    .references(() => workoutRoutines.id),
  name: text('name').notNull(),
  refSets: integer('ref_sets'),
  refReps: integer('ref_reps'),
  restSeconds: integer('rest_seconds'),
  notes: text('notes'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const workoutSessions = sqliteTable('workout_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  routineId: integer('routine_id').references(() => workoutRoutines.id),
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const sessionExercises = sqliteTable('session_exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionId: integer('session_id')
    .notNull()
    .references(() => workoutSessions.id),
  exerciseName: text('exercise_name').notNull(),
  routineExerciseId: integer('routine_exercise_id').references(
    () => routineExercises.id
  ),
  skipped: integer('skipped').notNull().default(0),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const sessionSets = sqliteTable('session_sets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionExerciseId: integer('session_exercise_id')
    .notNull()
    .references(() => sessionExercises.id),
  setNumber: integer('set_number').notNull(),
  reps: integer('reps'),
  weightKg: real('weight_kg'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
// Removed old tables from end as they were placed incorrectly before

