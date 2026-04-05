// ─── Workout Store ──────────────────────────────────────────────

import { create } from 'zustand';
import type { WorkoutRoutine, WorkoutSession, SessionExercise } from '../types/workout.types';

interface WorkoutState {
  routines: WorkoutRoutine[];
  activeSession: WorkoutSession | null;
  sessions: WorkoutSession[];
  isLoading: boolean;

  loadRoutines: () => Promise<void>;
  createRoutine: (name: string) => Promise<WorkoutRoutine | null>;
  startSession: (routineId?: number) => Promise<void>;
  logSet: (sessionExerciseId: number, reps: number, weightKg: number) => Promise<void>;
  skipExercise: (sessionExerciseId: number) => Promise<void>;
  finishSession: (notes?: string) => Promise<void>;
  getLastSessionForExercise: (exerciseName: string) => Promise<SessionExercise | null>;
  checkActiveSession: () => Promise<void>;
}

export const useWorkoutStore = create<WorkoutState>((set) => ({
  routines: [],
  activeSession: null,
  sessions: [],
  isLoading: false,

  loadRoutines: async () => { /* TODO */ },
  createRoutine: async (_name) => null,
  startSession: async (_routineId) => { /* TODO */ },
  logSet: async (_sessionExerciseId, _reps, _weightKg) => { /* TODO */ },
  skipExercise: async (_sessionExerciseId) => { /* TODO */ },
  finishSession: async (_notes) => { /* TODO */ },
  getLastSessionForExercise: async (_exerciseName) => null,
  checkActiveSession: async () => { /* TODO */ },
}));
