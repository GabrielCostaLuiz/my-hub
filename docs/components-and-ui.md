# Shared Components & UI Patterns

---

## Theme & Colors

All colors must be referenced from `constants/theme.ts`. Never hardcode hex values in components.

```ts
// constants/theme.ts
export const colors = {
  // Backgrounds
  bgPrimary:    '#FFFFFF',
  bgSecondary:  '#F5F5F3',
  bgTertiary:   '#EBEBEA',

  // Text
  textPrimary:   '#1A1A18',
  textSecondary: '#6B6B66',
  textTertiary:  '#9B9B96',
  textInverse:   '#FFFFFF',

  // Brand / accent
  accent:        '#1A1A18',
  accentSoft:    '#EBEBEA',

  // Module colors
  diet:    '#2D7D52',   // green
  dietBg:  '#EAF3DE',
  shop:    '#533AB7',   // purple
  shopBg:  '#EEEDFE',
  bills:   '#854F0B',   // amber
  billsBg: '#FAEEDA',
  workout: '#ba1a1a',   // red
  workoutBg: '#FCEBEB',

  // Semantic
  success:    '#2D7D52',
  successBg:  '#EAF3DE',
  warning:    '#BA7517',
  warningBg:  '#FAEEDA',
  danger:     '#A32D2D',
  dangerBg:   '#FCEBEB',
  info:       '#185FA5',
  infoBg:     '#E6F1FB',

  // Stock levels
  stockOk:     '#2D7D52',
  stockMedium: '#BA7517',
  stockLow:    '#E24B4A',
  stockEmpty:  '#A32D2D',

  // Border
  border:      'rgba(0,0,0,0.08)',
  borderMedium:'rgba(0,0,0,0.15)',
}

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
}

export const radius = {
  sm: 6, md: 8, lg: 12, xl: 16, full: 999,
}

export const fontSize = {
  xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, xxxl: 32,
}
```

---

## Shared Components

### `BottomSheet`
Used for all quick actions: confirm consumption, edit price, mark paid, register set, etc.

- Props: `visible`, `onClose`, `title`, `children`
- Always renders above everything else (absolute position with overlay)
- Closes on overlay tap or swipe down
- Never use `position: fixed` — wrap in a full-screen absolute container

### `ConfirmSheet`
Wrapper around `BottomSheet` for destructive or important confirmations.

- Props: `visible`, `onClose`, `onConfirm`, `title`, `description`, `confirmLabel`, `destructive?`
- Confirm button is red if `destructive = true`

### `StockLevelBar`
Visual bar showing stock level for a product.

```tsx
// Props: quantity, threshold, unit
// Renders a horizontal bar with color based on level
```

### `MacroRing` or `MacroBar`
Visual representation of daily macro progress.

- Shows protein / fat / carbs as portions of total calories
- Used on the Home screen summary card and Diet macros panel

### `EmptyState`
Reusable empty state for lists.

- Props: `icon?`, `title`, `description`, `actionLabel?`, `onAction?`

### `ModuleBadge`
Colored pill used to indicate which module a piece of data belongs to.

- Props: `module: 'diet' | 'shopping' | 'bills' | 'workout'`
- Uses the module color from theme

### `ActiveSessionBanner`
Persistent banner rendered at root layout level when a workout session is active.

- Queries `workoutStore.activeSession` — if not null, renders the banner
- Fixed to top of screen, below the status bar
- Must not overlap with screen headers — screens account for its height via a constant

---

## Navigation Patterns

### Global bottom nav (5 tabs)
```
Home | Diet | Shopping | Bills | Workout
```
Defined in `app/(tabs)/_layout.tsx`.

### Module bottom nav (4 tabs each)
Each module has its own `_layout.tsx` with 4 inner tabs. When the user is inside a module, they see:
- The module's 4 sub-tabs in the bottom nav
- A back arrow in the header to return to Home

This is achieved by replacing the global bottom nav tabs with contextual ones when inside a module's `_layout.tsx`.

### Modals and sheets
- Full-screen modals (e.g. active workout session, shopping list in use): use Expo Router modal route
- Quick action sheets (e.g. mark paid, edit price, confirm consumption): use `BottomSheet` component rendered inline

---

## Forms

- All form inputs use a shared `TextInput` wrapper that applies consistent styling
- Number inputs always use `keyboardType="numeric"` or `"decimal-pad"`
- Quantity/weight inputs default to `"decimal-pad"`
- Required fields are validated before submit — show inline error messages below the field, not alerts
- Never use `Alert.alert` for form validation — use inline error states

---

## Lists & Performance

- All lists use `FlatList` or `SectionList` — never `ScrollView` with mapped items
- Provide `keyExtractor` always
- Use `getItemLayout` for lists with fixed item heights
- Catalog and history lists can be long — implement pagination or windowing if > 100 items

---

## Date & Time Formatting

```ts
// All dates stored as ISO 8601 strings in SQLite (TEXT columns)
// Always store in UTC, display in local time

import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Display formats
const formatDate = (iso: string) =>
  format(new Date(iso), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })

const formatTime = (iso: string) =>
  format(new Date(iso), 'HH:mm', { locale: ptBR })

const formatShortDate = (iso: string) =>
  format(new Date(iso), 'dd/MM/yyyy', { locale: ptBR })
```

All dates stored to DB: `new Date().toISOString()`.