// ─── Workout Repository ─────────────────────────────────────────

import { eq, desc, sql } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { workoutRoutines, routineExercises, workoutSessions, sessionExercises, sessionSets } from '@/core/db/schema';
import type { DrizzleDB } from '@/core/db/client';
import type { WorkoutRoutine, RoutineExercise, WorkoutSession, SessionExercise, SessionSet } from '../types/workout.types';

export class WorkoutRepository extends BaseRepository<typeof workoutRoutines> {
  constructor(db: DrizzleDB) {
    super(db, workoutRoutines);
  }

  /** Get all active (non-archived) routines */
  async getActiveRoutines(): Promise<WorkoutRoutine[]> {
    return this.db
      .select()
      .from(workoutRoutines)
      .where(eq(workoutRoutines.isArchived, 0))
      .orderBy(workoutRoutines.name);
  }

  /** Get exercises for a routine */
  async getRoutineExercises(routineId: number): Promise<RoutineExercise[]> {
    return this.db
      .select()
      .from(routineExercises)
      .where(eq(routineExercises.routineId, routineId))
      .orderBy(routineExercises.sortOrder);
  }

  /** Get the active (unfinished) session */
  async getActiveSession(): Promise<WorkoutSession | undefined> {
    const result = await this.db
      .select()
      .from(workoutSessions)
      .where(sql`${workoutSessions.finishedAt} IS NULL`)
      .orderBy(desc(workoutSessions.startedAt))
      .limit(1);
    return result[0];
  }

  /** Get session history */
  async getSessionHistory(limit = 20): Promise<WorkoutSession[]> {
    return this.db
      .select()
      .from(workoutSessions)
      .where(sql`${workoutSessions.finishedAt} IS NOT NULL`)
      .orderBy(desc(workoutSessions.startedAt))
      .limit(limit);
  }

  /** Get exercises for a session */
  async getSessionExercises(sessionId: number): Promise<SessionExercise[]> {
    return this.db
      .select()
      .from(sessionExercises)
      .where(eq(sessionExercises.sessionId, sessionId))
      .orderBy(sessionExercises.sortOrder);
  }

  /** Get sets for a session exercise */
  async getExerciseSets(sessionExerciseId: number): Promise<SessionSet[]> {
    return this.db
      .select()
      .from(sessionSets)
      .where(eq(sessionSets.sessionExerciseId, sessionExerciseId))
      .orderBy(sessionSets.setNumber);
  }

  /** Find last completed session data for an exercise by name (case-insensitive) */
  async getLastSessionForExercise(exerciseName: string): Promise<{
    exercise: SessionExercise;
    sets: SessionSet[];
    sessionDate: string;
  } | null> {
    const result = await this.db
      .select()
      .from(sessionExercises)
      .innerJoin(workoutSessions, eq(workoutSessions.id, sessionExercises.sessionId))
      .where(
        sql`LOWER(${sessionExercises.exerciseName}) = LOWER(${exerciseName}) AND ${workoutSessions.finishedAt} IS NOT NULL`
      )
      .orderBy(desc(workoutSessions.finishedAt))
      .limit(1);

    if (result.length === 0) return null;

    const row = result[0];
    const sets = await this.getExerciseSets(row.session_exercises.id);

    return {
      exercise: row.session_exercises,
      sets,
      sessionDate: row.workout_sessions.startedAt,
    };
  }
}
