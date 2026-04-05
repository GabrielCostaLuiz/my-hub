# MyHub — Plano de Implementação (v2)

## Contexto

App React Native (Expo) local-first com 4 módulos: Dieta, Compras, Contas e Treino. Projeto em estado boilerplate, precisa de toda a arquitetura feature-based com Expo Router.

---

## Decisões Confirmadas

| Decisão | Escolha |
|---|---|
| Bottom Sheet | `@gorhom/bottom-sheet` |
| Ícones | `@expo/vector-icons` (já incluído no Expo) |
| ORM | **Drizzle ORM** (`drizzle-orm/expo-sqlite`) |
| Design Patterns | **Repository** (acesso a dados), **Factory** (criação de repos), **Facade** (stores como fachada) |
| Home Screen | Dashboard bento grid (adaptado do mockup Stitch) |
| Entrega | **Módulo a módulo**: Scaffolding+Home → Compras → Dieta → Contas → Treino |

---

## Abordagem de Entrega

```
Fase 1 (AGORA): Scaffolding completo + Home Screen
Fase 2 (após aprovação): Módulo Compras
Fase 3 (após aprovação): Módulo Dieta
Fase 4 (após aprovação): Módulo Contas
Fase 5 (após aprovação): Módulo Treino
```

> [!IMPORTANT]
> Cada fase só inicia após aprovação explícita do usuário na fase anterior.

---

## Fase 1 — Scaffolding + Home Screen

### 1.1 Dependências a Instalar

```bash
# Expo Router + Navigation
npx expo install expo-router expo-linking expo-constants

# Database
npx expo install expo-sqlite

# Drizzle ORM
npm install drizzle-orm
npm install -D drizzle-kit babel-plugin-inline-import

# State Management
npm install zustand

# Date Utils
npm install date-fns

# Charts (SVG)
npx expo install react-native-svg

# Bottom Sheet + Gesture Handler
npm install @gorhom/bottom-sheet react-native-gesture-handler
```

> **Já instaladas:** `expo-status-bar`, `react-native-safe-area-context`, `react-native-screens`, `react-native-reanimated`

---

### 1.2 Configurações a Modificar

#### [MODIFY] [package.json](file:///c:/www/mobile/my-hub/package.json)
- `"main"`: `"node_modules/expo/AppEntry.js"` → `"expo-router/entry"`

#### [MODIFY] [app.json](file:///c:/www/mobile/my-hub/app.json)
- Adicionar `"scheme": "myhub"`
- Adicionar plugins: `"expo-router"`, `"expo-sqlite"`

#### [MODIFY] [tsconfig.json](file:///c:/www/mobile/my-hub/tsconfig.json)
- Mudar paths: `"@/*": ["src/*"]` → `"@/*": ["./*"]`

#### [MODIFY] [tailwind.config.js](file:///c:/www/mobile/my-hub/tailwind.config.js)
- Expandir `content` para incluir `app/**`, `features/**`, `core/**`
- Adicionar cores do theme no `extend.colors`

#### [MODIFY] [metro.config.js](file:///c:/www/mobile/my-hub/metro.config.js)
- Adicionar `config.resolver.sourceExts.push('sql')` para migrations do Drizzle

#### [MODIFY] [babel.config.js](file:///c:/www/mobile/my-hub/babel.config.js)
- Adicionar plugin `["inline-import", { "extensions": [".sql"] }]`

#### [NEW] drizzle.config.ts
```ts
import { defineConfig } from 'drizzle-kit';
export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './core/db/schema.ts',
  out: './drizzle',
});
```

#### [DELETE] App.tsx, components/EditScreenInfo.tsx, components/ScreenContent.tsx

---

### 1.3 Estrutura de Diretórios

```
app/                              ← Expo Router (só roteamento)
  _layout.tsx                     ← Root Layout (DB init, providers, ActiveSessionBanner)
  (tabs)/
    _layout.tsx                   ← Bottom tabs globais (5 tabs)
    index.tsx                     ← Home Dashboard
    diet/
      _layout.tsx                 ← Sub-tabs dieta (4)
      index.tsx / meals.tsx / weight.tsx / adjust.tsx
    shopping/
      _layout.tsx                 ← Sub-tabs compras (4)
      index.tsx / catalog.tsx / history.tsx / compare.tsx
    bills/
      _layout.tsx                 ← Sub-tabs contas (4)
      index.tsx / manage.tsx / summary.tsx / history.tsx
    workout/
      _layout.tsx                 ← Sub-tabs treino (4)
      index.tsx / routines.tsx / history.tsx / progress.tsx
  (modals)/
    _layout.tsx
    active-session.tsx

features/                         ← Lógica de negócio
  home/
    screens/HomeScreen.tsx        ← Dashboard bento grid
    components/
      HeroCard.tsx                ← Card "Resumo da Manhã"
      DietSummaryCard.tsx         ← Card macros + peso
      WorkoutCard.tsx             ← Card treino do dia
      BillsCard.tsx               ← Card contas pendentes
      ShoppingCard.tsx            ← Card itens em falta

  diet/
    screens/ (4 telas — placeholder por agora)
    repositories/dietRepository.ts
    stores/dietStore.ts
    types/diet.types.ts

  shopping/
    screens/ (4 telas — placeholder)
    repositories/shoppingRepository.ts
    repositories/stockRepository.ts
    stores/shoppingStore.ts
    stores/stockStore.ts
    types/shopping.types.ts

  bills/
    screens/ (4 telas — placeholder)
    repositories/billsRepository.ts
    stores/billsStore.ts
    types/bills.types.ts

  workout/
    screens/ (4 telas — placeholder)
    repositories/workoutRepository.ts
    stores/workoutStore.ts
    types/workout.types.ts

core/                             ← Compartilhado
  components/
    BottomSheet.tsx
    ConfirmSheet.tsx
    EmptyState.tsx
    ModuleBadge.tsx
    ActiveSessionBanner.tsx
    StockLevelBar.tsx
    TextInput.tsx
  db/
    client.ts                     ← Singleton: openDatabaseSync + drizzle()
    schema.ts                     ← Drizzle schema (todas as 16 tabelas)
    repository.ts                 ← BaseRepository<T> genérico
    factory.ts                    ← RepositoryFactory
  theme/
    theme.ts                      ← colors, spacing, radius, fontSize
    calculations.ts               ← Harris-Benedict, macro priority
  utils/
    date.ts                       ← formatDate, formatTime, formatMonth, etc.

drizzle/                          ← Gerado pelo drizzle-kit (migrations SQL)
```

---

### 1.4 Drizzle Schema (core/db/schema.ts)

Definição das 16 tabelas usando `sqliteTable` do Drizzle:

```ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// diet_profile, macro_adjustments, weight_records,
// meal_plans, meals, meal_foods, meal_consumption_log, stock_deduction_log,
// products, product_market_prices,
// shopping_lists, shopping_list_items, stock_adjustments,
// bills, bill_payments,
// workout_routines, routine_exercises, workout_sessions, session_exercises, session_sets
```

Cada tabela segue exatamente o schema da `ARCHITECTURE.md`, mas com a sintaxe Drizzle.

---

### 1.5 Design Patterns — Data Layer

#### Repository Pattern

```ts
// core/db/repository.ts
export class BaseRepository<TTable, TInsert, TSelect> {
  constructor(
    protected db: DrizzleDB,
    protected table: TTable
  ) {}

  async findAll(): Promise<TSelect[]> { ... }
  async findById(id: number): Promise<TSelect | undefined> { ... }
  async create(data: TInsert): Promise<TSelect> { ... }
  async update(id: number, data: Partial<TInsert>): Promise<void> { ... }
  async delete(id: number): Promise<void> { ... }
}
```

#### Feature Repositories (estendem Base)

```ts
// features/diet/repositories/dietRepository.ts
export class DietRepository extends BaseRepository<...> {
  async getActiveProfile(): Promise<DietProfile | null> { ... }
  async applyAdjustment(profileId: number, adj: AdjustMacrosInput): Promise<void> { ... }
  async getWeightHistory(): Promise<WeightRecord[]> { ... }
}
```

#### Factory Pattern

```ts
// core/db/factory.ts
export class RepositoryFactory {
  private db: DrizzleDB;

  constructor(db: DrizzleDB) { this.db = db; }

  createDietRepository(): DietRepository { return new DietRepository(this.db); }
  createShoppingRepository(): ShoppingRepository { return new ShoppingRepository(this.db); }
  createBillsRepository(): BillsRepository { return new BillsRepository(this.db); }
  createWorkoutRepository(): WorkoutRepository { return new WorkoutRepository(this.db); }
  createStockRepository(): StockRepository { return new StockRepository(this.db); }
}
```

#### Facade Pattern (Zustand Stores)

As stores servem como **fachada** entre UI e repositórios:

```
UI Component → Store Action → Repository Method → Drizzle Query → SQLite
                           → Store State Update → UI Re-render
```

---

### 1.6 Home Screen — Dashboard (Adaptação do Mockup Stitch)

Layout adaptado para React Native com NativeWind:

```
┌─────────────────────────────────┐
│ [Avatar]  Bom dia, Alex    [⚙] │  ← Header
├─────────────────────────────────┤
│  ╔═══════════════════════════╗  │
│  ║  RESUMO DA MANHÃ         ║  │  ← HeroCard
│  ║  Seu Dia, Composto       ║  │     Gradient primary→primary-container
│  ║  84% atingido   ████░ 12/15║ │     Progress bar + stat
│  ╚═══════════════════════════╝  │
│                                 │
│  ┌──────────────────────────┐   │
│  │  🥗 DIETA                │   │  ← DietSummaryCard (dark bg)
│  │  Última refeição: Almoço │   │     Barras de macro (P/C/G)
│  │  ████ 1850/2200 kcal     │   │     Peso atual + tendência
│  │  [Registrar Refeição]    │   │
│  └──────────────────────────┘   │
│                                 │
│  ┌──────────────────────────┐   │
│  │  🏋️ TREINO               │   │  ← WorkoutCard (dark bg)
│  │  Treino A - Peito/Tri    │   │     Previsão e CTA
│  │  [Iniciar Treino]        │   │
│  └──────────────────────────┘   │
│                                 │
│  ┌────────────┬─────────────┐   │
│  │ 💰 CONTAS  │ 🛒 COMPRAS  │   │  ← BillsCard + ShoppingCard
│  │ 03 pend.   │ 03 em falta │   │     Side by side (grid 2 cols)
│  │ [Pagar]    │ [Abrir]     │   │
│  └────────────┴─────────────┘   │
└─────────────────────────────────┘
```

**Cores:** Fundo dark (`inverse-surface` / `#293040`) nos cards dos módulos, com texto branco e accent colors por módulo.

---

### 1.7 Navigation Architecture

#### Root Layout (`app/_layout.tsx`)
1. Abre o DB com `openDatabaseSync('myhub.db')`
2. Inicializa Drizzle: `drizzle(expo)`
3. Roda migrations com `useMigrations(db, migrations)`
4. Loading state enquanto migrations rodam
5. Renderiza `<ActiveSessionBanner />` condicionalmente (lê `workoutStore.activeSession`)
6. Renderiza `<Stack>` principal

#### Global Tabs (`app/(tabs)/_layout.tsx`)
```
5 tabs: Home | Dieta | Compras | Contas | Treino
Ícones: home | nutrition | cart | wallet | barbell (Ionicons)
```

#### Module Layouts (e.g. `app/(tabs)/diet/_layout.tsx`)
```
4 sub-tabs com ícones contextuais
Header com back arrow para Home (opcional — via headerLeft)
```

---

## O Que Será Construído AGORA (Fase 1)

| Categoria | Arquivos | Status |
|---|---|---|
| **Configs** | package.json, app.json, tsconfig, tailwind, metro, babel, drizzle.config | Modificar |
| **Theme** | `core/theme/theme.ts`, `core/theme/calculations.ts` | Novo |
| **Utils** | `core/utils/date.ts` | Novo |
| **DB** | `core/db/client.ts`, `core/db/schema.ts`, `core/db/repository.ts`, `core/db/factory.ts` | Novo |
| **Migrations** | `drizzle/` (gerado via drizzle-kit) | Novo |
| **Types** | Todos os 4 features `types/*.ts` | Novo |
| **Stores** | Todos os 5 stores (esqueleto com TODO) | Novo |
| **Repositories** | Todos os 5 repositories (esqueleto com TODO) | Novo |
| **Shared Components** | `BottomSheet`, `ConfirmSheet`, `EmptyState`, `ActiveSessionBanner`, `TextInput` | Novo |
| **Navigation** | Root layout, tabs layout, 4 module layouts | Novo |
| **Home Screen** | `HomeScreen` + 5 cards (Hero, Diet, Workout, Bills, Shopping) | Novo |
| **Module Screens** | 16 telas placeholder (texto + ícone apenas) | Novo |

---

## Verification Plan

### Automated
```bash
npx expo start --clear  # Verificar compilação
npx drizzle-kit generate # Verificar schema Drizzle
```

### Manual
- Navegar entre as 5 tabs globais
- Entrar em cada módulo e navegar sub-tabs
- Home screen renderiza todos os cards do dashboard
- DB inicializa sem erros
- Placeholder screens aparecem em cada sub-tab
