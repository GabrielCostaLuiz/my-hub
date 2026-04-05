# Architecture & Technical Decisions

## Overview

MyHub is a fully offline, local-first mobile app. There is no backend, no authentication, no network layer. All data lives in a local SQLite database on the device.

---

## Data Flow

```
User Action
  → Component (UI only, no logic)
    → Zustand Store Action
      → db/queries/ (SQL via expo-sqlite)
        → SQLite (local database)
      → Store state update (set())
        → Component re-render
```

No step should be skipped. Components never talk to the DB directly. Stores never render. DB queries never know about UI state.

---

## Database Schema

### diet_profile
```sql
CREATE TABLE diet_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  weight_kg REAL NOT NULL,
  height_cm REAL NOT NULL,
  age INTEGER NOT NULL,
  sex TEXT NOT NULL CHECK(sex IN ('male', 'female')),
  activity_level TEXT NOT NULL CHECK(activity_level IN ('sedentary','light','moderate','active','very_active')),
  goal TEXT NOT NULL CHECK(goal IN ('lose','maintain','gain')),
  bmr REAL NOT NULL,
  tdee REAL NOT NULL,
  target_calories REAL NOT NULL,
  calc_protein_g REAL NOT NULL,
  calc_fat_g REAL NOT NULL,
  calc_carbs_g REAL NOT NULL,
  adj_protein_g REAL,
  adj_fat_g REAL,
  adj_carbs_g REAL,
  adj_target_calories REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### macro_adjustments
```sql
CREATE TABLE macro_adjustments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES diet_profile(id),
  prev_protein_g REAL,
  prev_fat_g REAL,
  prev_carbs_g REAL,
  prev_calories REAL,
  new_protein_g REAL,
  new_fat_g REAL,
  new_carbs_g REAL,
  new_calories REAL,
  reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### weight_records
```sql
CREATE TABLE weight_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  weight_kg REAL NOT NULL,
  recorded_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### meal_plans
```sql
CREATE TABLE meal_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### meals
```sql
CREATE TABLE meals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL REFERENCES meal_plans(id),
  title TEXT NOT NULL,
  scheduled_time TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### meal_foods
```sql
CREATE TABLE meal_foods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_id INTEGER NOT NULL REFERENCES meals(id),
  name TEXT NOT NULL,
  quantity_amount REAL,
  quantity_unit TEXT,
  weight_grams REAL,
  notes TEXT,
  product_id INTEGER REFERENCES products(id),
  stock_deduct_amount REAL,
  stock_deduct_unit TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### meal_consumption_log
```sql
CREATE TABLE meal_consumption_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_id INTEGER NOT NULL REFERENCES meals(id),
  consumed_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### stock_deduction_log
```sql
CREATE TABLE stock_deduction_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consumption_log_id INTEGER NOT NULL REFERENCES meal_consumption_log(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  deducted_amount REAL NOT NULL,
  unit TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### products
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT,
  stock_unit TEXT NOT NULL,
  stock_quantity REAL NOT NULL DEFAULT 0,
  base_price REAL,
  notes TEXT,
  low_stock_threshold REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### product_market_prices
```sql
CREATE TABLE product_market_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  market_name TEXT NOT NULL,
  price REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### shopping_lists
```sql
CREATE TABLE shopping_lists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','finalized')),
  total_paid REAL,
  notes TEXT,
  finalized_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### shopping_list_items
```sql
CREATE TABLE shopping_list_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  list_id INTEGER NOT NULL REFERENCES shopping_lists(id),
  product_id INTEGER REFERENCES products(id),
  name TEXT NOT NULL,
  quantity REAL NOT NULL DEFAULT 1,
  quantity_unit TEXT,
  reference_price REAL,
  actual_price REAL,
  checked INTEGER NOT NULL DEFAULT 0,
  purchased INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### stock_adjustments
```sql
CREATE TABLE stock_adjustments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  prev_quantity REAL NOT NULL,
  new_quantity REAL NOT NULL,
  reason TEXT,
  adjustment_type TEXT NOT NULL CHECK(adjustment_type IN ('manual','purchase','consumption')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### bills
```sql
CREATE TABLE bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  recurrence_type TEXT NOT NULL CHECK(recurrence_type IN ('recurring','installment')),
  installment_count INTEGER,
  start_month TEXT NOT NULL,
  due_day INTEGER,
  category TEXT,
  notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### bill_payments
```sql
CREATE TABLE bill_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bill_id INTEGER NOT NULL REFERENCES bills(id),
  month TEXT NOT NULL,
  amount_paid REAL,
  paid_at TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','overdue')),
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### workout_routines
```sql
CREATE TABLE workout_routines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### routine_exercises
```sql
CREATE TABLE routine_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id INTEGER NOT NULL REFERENCES workout_routines(id),
  name TEXT NOT NULL,
  ref_sets INTEGER,
  ref_reps INTEGER,
  rest_seconds INTEGER,
  notes TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### workout_sessions
```sql
CREATE TABLE workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id INTEGER REFERENCES workout_routines(id),
  started_at TEXT NOT NULL,
  finished_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### session_exercises
```sql
CREATE TABLE session_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES workout_sessions(id),
  exercise_name TEXT NOT NULL,
  routine_exercise_id INTEGER REFERENCES routine_exercises(id),
  skipped INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### session_sets
```sql
CREATE TABLE session_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_exercise_id INTEGER NOT NULL REFERENCES session_exercises(id),
  set_number INTEGER NOT NULL,
  reps INTEGER,
  weight_kg REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

## Zustand Store Shapes

### dietStore
```ts
interface DietStore {
  profile: DietProfile | null
  adjustments: MacroAdjustment[]
  weightRecords: WeightRecord[]
  activePlan: MealPlan | null
  meals: Meal[]

  loadProfile: () => Promise<void>
  saveProfile: (data: CreateDietProfileInput) => Promise<void>
  applyAdjustment: (data: AdjustMacrosInput) => Promise<void>
  restoreOriginal: () => Promise<void>
  restoreAdjustment: (adjustmentId: number) => Promise<void>
  logWeight: (kg: number) => Promise<void>
  loadActivePlan: () => Promise<void>
  consumeMeal: (mealId: number, deductions: StockDeduction[]) => Promise<void>
}
```

### shoppingStore
```ts
interface ShoppingStore {
  lists: ShoppingList[]
  activeLists: ShoppingList[]
  catalog: Product[]

  loadLists: () => Promise<void>
  createList: (name: string) => Promise<ShoppingList>
  addItemToList: (listId: number, item: AddListItemInput) => Promise<void>
  checkItem: (itemId: number, actualPrice?: number) => Promise<void>
  finalizeList: (listId: number, notes?: string) => Promise<void>
  loadCatalog: () => Promise<void>
  createProduct: (data: CreateProductInput) => Promise<Product>
  updateProduct: (id: number, data: Partial<CreateProductInput>) => Promise<void>
  addMarketPrice: (productId: number, marketName: string, price: number) => Promise<void>
}
```

### stockStore
```ts
interface StockStore {
  items: StockItem[]

  loadStock: () => Promise<void>
  adjustStock: (productId: number, newQty: number, reason?: string) => Promise<void>
  deductStock: (deductions: StockDeduction[], consumptionLogId: number) => Promise<void>
  getLowStockItems: () => StockItem[]
}
```

### billsStore
```ts
interface BillsStore {
  bills: Bill[]
  payments: BillPayment[]

  loadBills: () => Promise<void>
  createBill: (data: CreateBillInput) => Promise<Bill>
  updateBill: (id: number, data: Partial<CreateBillInput>) => Promise<void>
  deactivateBill: (id: number) => Promise<void>
  getBillsForMonth: (month: string) => Bill[]
  markPaid: (billId: number, month: string, amountPaid: number, notes?: string) => Promise<void>
}
```

### workoutStore
```ts
interface WorkoutStore {
  routines: WorkoutRoutine[]
  activeSession: WorkoutSession | null
  sessions: WorkoutSession[]

  loadRoutines: () => Promise<void>
  createRoutine: (name: string) => Promise<WorkoutRoutine>
  startSession: (routineId?: number) => Promise<void>
  logSet: (sessionExerciseId: number, reps: number, weightKg: number) => Promise<void>
  skipExercise: (sessionExerciseId: number) => Promise<void>
  finishSession: (notes?: string) => Promise<void>
  getLastSessionForExercise: (exerciseName: string) => Promise<SessionExercise | null>
}
```

---

## Macro Calculation Logic

Always use these exact formulas. Reference: `constants/calculations.ts`

```ts
// Harris-Benedict revised
const bmr_male = 88.362 + (13.397 * weight_kg) + (4.799 * height_cm) - (5.677 * age)
const bmr_female = 447.593 + (9.247 * weight_kg) + (3.098 * height_cm) - (4.330 * age)

const ACTIVITY_MULTIPLIERS = {
  sedentary:   1.2,
  light:       1.375,
  moderate:    1.55,
  active:      1.725,
  very_active: 1.9,
}

const GOAL_MULTIPLIERS = {
  lose:     0.85,
  maintain: 1.0,
  gain:     1.15,
}

// Macro priority order — never change this order
const protein_g  = weight_kg * 2        // protein first
const fat_g      = weight_kg * 1        // fat second
const protein_kcal = protein_g * 4
const fat_kcal     = fat_g * 9
const remaining_kcal = target_calories - protein_kcal - fat_kcal
const carbs_g    = remaining_kcal / 4   // carbs absorb the rest
```

---

## Key Integration: Diet ↔ Stock

This is the most critical cross-module integration. The flow must be:

```
User taps "Mark as consumed" on a meal
  → App computes preview: which products will be deducted and by how much
  → Show confirmation sheet to user with editable quantities
  → User confirms (or adjusts and confirms)
    → INSERT into meal_consumption_log
    → For each linked meal_food with product_id:
        → UPDATE products SET stock_quantity = stock_quantity - deducted_amount
        → INSERT into stock_deduction_log
        → INSERT into stock_adjustments (type = 'consumption')
    → Update stockStore state
    → Update shoppingStore catalog state
```

**Stock can go negative.** Flag it visually but do not block the operation.
**Never skip the confirmation step.** This is a hard business rule.