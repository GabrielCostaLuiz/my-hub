# Module: Diet

Reference: `docs/prd_geral.md` — Módulo 1

---

## Screens & Navigation

```
diet/
  _layout.tsx     → bottom tab nav with 4 tabs
  index.tsx       → Macros panel (default tab)
  meals.tsx       → Meals planner + daily consumption
  weight.tsx      → Weekly weight log + chart
  adjust.tsx      → Fine-tune macros + adjustment history
```

---

## Macros Panel (index.tsx)

Shows the user's current daily targets. Always display both the calculated values and adjusted values (if any adjustment exists).

**Display priority:**
- If `adj_target_calories` is set → show adjusted values as active targets
- Otherwise → show `calc_*` values
- Always show the original calculated values as a secondary reference below

**Computed selectors (never store these as state):**
```ts
// derived from current active targets
const totalCalories = protein_kcal + fat_kcal + carbs_kcal
const proteinPerKg = protein_g / weight_kg
const fatPerKg = fat_g / weight_kg
const carbsPerKg = carbs_g / weight_kg
```

---

## Weight Log (weight.tsx)

- One record per week is the intended use, but the app does not technically enforce this — the user can log any time
- Display chart as a line graph ordered by `recorded_at ASC`
- Trend indicator logic:
  - Need at least 2 records to show trend
  - Compare last record vs second-to-last
  - "gaining" if diff > +0.1 kg, "losing" if diff < -0.1 kg, "stable" otherwise
- Suggestion logic (display only — never auto-apply):
  - Goal is `gain` + last 2 records show stable → suggest increasing carbs
  - Goal is `lose` + last 2 records show stable → suggest reviewing calories
  - Goal is `gain` + last record gained > 0.5 kg → warn that surplus may be too high

---

## Meals Planner (meals.tsx)

### Meal plan model
- A `MealPlan` is a named template (e.g. "Base Diet", "Heavy Training Week")
- Only one plan can be `is_active = 1` at a time
- Switching plans updates `is_active` — previous plan becomes inactive but is not deleted

### Daily view
- Show meals ordered by `scheduled_time ASC` (nulls last)
- For each meal, show its foods and the consumption status for today
- Check `meal_consumption_log` for today's date to determine if a meal has been consumed

### Consumption flow — critical
```
1. User taps "Mark as consumed" on a meal
2. Query meal_foods WHERE meal_id = ? AND product_id IS NOT NULL
3. Build deduction preview: [{product, name, amount, unit}]
4. Show ConfirmConsumptionSheet with editable amounts
5. On confirm:
   a. INSERT meal_consumption_log (meal_id, consumed_at = NOW())
   b. For each deduction with product_id:
      - UPDATE products SET stock_quantity -= amount
      - INSERT stock_deduction_log
      - INSERT stock_adjustments (type = 'consumption')
6. Refresh stockStore
```

Never skip step 4. Never auto-confirm.

### Food linking
- When adding/editing a food in a meal, the user can optionally link it to a product from the catalog
- The link stores: `product_id`, `stock_deduct_amount`, `stock_deduct_unit`
- If the food's unit differs from the product's `stock_unit`, display a warning — do not auto-convert units in V1

---

## Macro Adjustment (adjust.tsx)

### Two adjustment modes
- **Auto mode:** changing one macro recomputes the others proportionally to hit the same calorie target
- **Manual mode:** changing one macro leaves others unchanged (total calories will drift — that's fine, show the new total)

### What gets stored
```ts
// Always store BOTH — never overwrite the original
diet_profile.calc_protein_g   // original, never changes after first save
diet_profile.adj_protein_g    // null if no adjustment, otherwise current adjusted value

// Every change also inserts a row in macro_adjustments
// with prev_ and new_ values for rollback
```

### Restore logic
- "Restore original" → sets all `adj_*` fields to null in `diet_profile`
- "Restore specific version" → sets `adj_*` fields to the `new_*` values from that `macro_adjustments` row