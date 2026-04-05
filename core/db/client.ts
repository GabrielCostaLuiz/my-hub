// ─── Database Client (Singleton) ────────────────────────────────
// Single source of truth for the Drizzle + expo-sqlite connection.

import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

const DB_NAME = 'myhub.db';

const expoDb = openDatabaseSync(DB_NAME, { enableChangeListener: true });

// Enable WAL mode and foreign keys for performance and integrity
expoDb.execSync('PRAGMA journal_mode = WAL;');
expoDb.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(expoDb, { schema });

export type DrizzleDB = typeof db;

export { expoDb };
