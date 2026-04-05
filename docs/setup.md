# Project Setup Guide

---

## Init

```bash
pnpx rn-new my-hub --nativewind
cd my-hub
```

---

## Required Dependencies

```bash
# Navigation
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar

# Database
npx expo install expo-sqlite

# State
npm install zustand

# Date utils
npm install date-fns

# Charts (for weight log and exercise progress)
npm install react-native-svg
npx expo install react-native-svg

# Optional: bottom sheet (or build custom)
npm install @gorhom/bottom-sheet react-native-reanimated react-native-gesture-handler
```

---

## app.json / app.config.ts

```json
{
  "expo": {
    "scheme": "myfit",
    "plugins": [
      "expo-router",
      "expo-sqlite"
    ]
  }
}
```

---

## entry point (package.json)

```json
{
  "main": "expo-router/entry"
}
```

---

## tsconfig.json

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

## Database Initialization

Create `db/schema.ts` with all CREATE TABLE statements.
Create `db/migrations/index.ts` that runs all migrations in order on app startup.

```ts
// db/migrations/index.ts
import * as SQLite from 'expo-sqlite'

export const runMigrations = async (db: SQLite.SQLiteDatabase) => {
  await db.execAsync(`PRAGMA journal_mode = WAL;`)
  await db.execAsync(`PRAGMA foreign_keys = ON;`)
  // run each migration in order
  await migration_001(db)
  // future: await migration_002(db)
}
```

Call `runMigrations` inside the root `app/_layout.tsx` before rendering any screens, using a loading state.

---

## Folder Creation Checklist

Before writing any feature code, create this structure:

```
mkdir -p app/(tabs)/diet
mkdir -p app/(tabs)/shopping
mkdir -p app/(tabs)/bills
mkdir -p app/(tabs)/workout
mkdir -p components/diet
mkdir -p components/shopping
mkdir -p components/bills
mkdir -p components/workout
mkdir -p components/shared
mkdir -p stores
mkdir -p db/queries
mkdir -p db/migrations
mkdir -p types
mkdir -p constants
mkdir -p docs
```

---

## First Files to Create (in order)

1. `constants/theme.ts` — colors, spacing, radius, fontSize
2. `types/*.ts` — all type definitions
3. `db/schema.ts` — all table definitions
4. `db/migrations/001_initial.ts` — CREATE TABLE statements
5. `db/migrations/index.ts` — migration runner
6. `stores/*.ts` — all Zustand stores (empty actions first)
7. `app/_layout.tsx` — root layout with DB init
8. `app/(tabs)/_layout.tsx` — global bottom nav
9. Module layouts and screens

---

## Important Expo Router Notes

- The `(tabs)` folder name is a route group — it does not appear in the URL
- Each module folder inside `(tabs)` needs its own `_layout.tsx` to define the module's inner tabs
- Modal routes go in `app/(modals)/` with `presentation: 'modal'` in the layout
- Use `useRouter()` from `expo-router` for programmatic navigation — never `useNavigation()` from react-navigation directly