// ─── Workout Types ──────────────────────────────────────────────

import type { workoutRoutines, routineExercises, workoutSessions, sessionExercises, sessionSets } from '@/core/db/schema';

// Inferred from Drizzle schema
export type WorkoutRoutine = typeof workoutRoutines.$inferSelect;
export type WorkoutRoutineInsert = typeof workoutRoutines.$inferInsert;

export type RoutineExercise = typeof routineExercises.$inferSelect;
export type RoutineExerciseInsert = typeof routineExercises.$inferInsert;

export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type WorkoutSessionInsert = typeof workoutSessions.$inferInsert;

export type SessionExercise = typeof sessionExercises.$inferSelect;
export type SessionExerciseInsert = typeof sessionExercises.$inferInsert;

export type SessionSet = typeof sessionSets.$inferSelect;
export type SessionSetInsert = typeof sessionSets.$inferInsert;

// Domain types
export interface SessionExerciseWithSets extends SessionExercise {
  sets: SessionSet[];
}

export interface SessionWithExercises extends WorkoutSession {
  exercises: SessionExerciseWithSets[];
  routineName?: string;
}

export interface ExerciseHistory {
  exerciseName: string;
  sessions: {
    date: string;
    maxWeight: number;
    totalVolume: number;
    sets: SessionSet[];
  }[];
  personalRecord: { weight: number; date: string } | null;
}
