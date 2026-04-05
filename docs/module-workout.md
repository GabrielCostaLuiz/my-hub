# Module: Workout

Reference: `docs/prd_geral.md` — Módulo 4

---

## Screens & Navigation

```
workout/
  _layout.tsx       → bottom tab nav with 4 tabs
  index.tsx         → Start workout (default tab)
  routines.tsx      → Manage routines
  history.tsx       → Session history
  progress.tsx      → Progress by exercise
```

---

## Core Concepts

### Routine vs Session
- A **routine** (`workout_routines`) is a template. It holds reference exercises with suggested sets, reps, and rest time. It never changes unless the user edits it.
- A **session** (`workout_sessions`) is a real training event. It records what the user actually did. It is always separate from the routine.
- **Routine values are defaults, not rules.** The user can do more sets, fewer reps, heavier weight — the session captures reality.

### Exercise identity
Exercises are identified by their `name` string across routines and sessions. There is no `exercises` master table in V1. This means:
- Progress tracking and "last session" lookup is done by matching `exercise_name` (case-insensitive)
- The user must keep exercise names consistent for history to connect properly
- Display a warning if the user types a name that is close but not identical to an existing exercise name (fuzzy match suggestion)

---

## Active Session Flow

### Starting a session
```
1. User selects a routine (or starts free session)
2. INSERT workout_sessions (routine_id, started_at = NOW())
3. If routine selected: for each routine_exercise, INSERT session_exercises
   (routine_exercise_id, exercise_name, sort_order)
4. Navigate to active session screen
5. Store active session id in workoutStore.activeSession
```

### During session — exercise screen
This is the most important screen in the workout module. Layout:

```
[Top card — previous session data]
  Exercise: Supino Reto
  Last trained: 15/03/2026
  Set 1: 20kg × 10 reps
  Set 2: 20kg × 10 reps
  Set 3: 22kg × 8 reps

[Current session]
  Set 1: [weight input] × [reps input]  ✓
  Set 2: [weight input] × [reps input]  ✓
  Set 3: [weight input] × [reps input]
  + Add set

[Footer]
  [Skip exercise]    [Next exercise →]
```

**The previous session card must always be visible while the user is logging sets for that exercise.** Do not collapse or hide it.

### Loading previous session data
```ts
const getLastSessionForExercise = async (exerciseName: string) => {
  // Find the most recent session_exercise with this name
  // that belongs to a finished session (finished_at IS NOT NULL)
  // Include its session_sets ordered by set_number
  const query = `
    SELECT se.*, ss.set_number, ss.reps, ss.weight_kg
    FROM session_exercises se
    JOIN workout_sessions ws ON ws.id = se.session_id
    LEFT JOIN session_sets ss ON ss.session_exercise_id = se.id
    WHERE LOWER(se.exercise_name) = LOWER(?)
      AND ws.finished_at IS NOT NULL
    ORDER BY ws.finished_at DESC, ss.set_number ASC
    LIMIT 20
  `
  // Group results by session_exercise, return the most recent one
}
```

### Logging a set
```
User fills weight and reps → taps confirm
  → INSERT session_sets (session_exercise_id, set_number, reps, weight_kg)
  → Mark that set row as confirmed in local UI state
```

Set numbers are 1-indexed and sequential. If user adds an extra set, it gets the next number.

### Skipping an exercise
```
User taps "Skip"
  → UPDATE session_exercises SET skipped = 1
  → Move to next exercise (do not insert any session_sets for skipped exercise)
```

### Adding an extra exercise
```
User taps "+ Add exercise" during session
  → INSERT session_exercises (session_id, exercise_name, sort_order = max + 1)
  → No routine_exercise_id (free exercise)
  → Navigate to that exercise screen
```

### Finishing a session
```
1. Show summary: X exercises done, Y skipped, total sets logged
2. Optional notes field
3. On confirm:
   a. UPDATE workout_sessions SET finished_at = NOW(), notes = ?
   b. Clear workoutStore.activeSession
4. Navigate to history
```

---

## Session History (history.tsx)

- List sessions ordered by `started_at DESC`
- Show: date, routine name (or "Free session"), duration (`finished_at - started_at`), total exercises done
- Tapping a session shows full detail: each exercise with all sets (weight × reps)
- "Repeat this session" button:
  - Creates a new session
  - Copies exercise names from the source session as new `session_exercises` rows
  - Does NOT copy sets (the user logs fresh)

---

## Progress by Exercise (progress.tsx)

User searches or selects an exercise by name. Display:

### Personal record
```ts
const pr = Math.max(...allSets.map(s => s.weight_kg ?? 0))
const prDate = allSets.find(s => s.weight_kg === pr)?.created_at
```

### Chart data — max weight per session
```ts
const chartData = sessions.map(session => ({
  date: session.started_at,
  maxWeight: Math.max(...session.sets.map(s => s.weight_kg ?? 0)),
  totalVolume: session.sets.reduce((sum, s) => sum + (s.weight_kg ?? 0) * (s.reps ?? 0), 0)
}))
```

### Last 5 sessions table
Show the 5 most recent sessions for that exercise with: date, sets × reps × weight for each set.

---

## Routine Management (routines.tsx)

- List active routines (is_archived = 0)
- Archived routines accessible via a toggle/filter
- Routine detail shows exercises in `sort_order ASC`
- Exercises can be reordered (drag to reorder → update sort_order for all affected rows in one transaction)
- Archiving a routine sets `is_archived = 1` — never DELETE a routine that has associated sessions
- Duplicating a routine: INSERT new routine + INSERT copies of all its routine_exercises with new routine_id

---

## Banner: Active Session

If `workoutStore.activeSession` is not null, all screens (including other modules) must show a persistent banner at the top:
```
▶ Treino em andamento — toque para voltar
```
Tapping the banner navigates back to the active session screen.
This banner is rendered at the root layout level, not inside the workout module.