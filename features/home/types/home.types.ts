import { quickTasks, quickTaskItems, quickNotes } from '@/core/db/schema';

export type QuickTask = typeof quickTasks.$inferSelect;
export type InsertQuickTask = typeof quickTasks.$inferInsert;

export type QuickTaskItem = typeof quickTaskItems.$inferSelect;
export type InsertQuickTaskItem = typeof quickTaskItems.$inferInsert;

export type QuickNote = typeof quickNotes.$inferSelect;
export type InsertQuickNote = typeof quickNotes.$inferInsert;

export type QuickTaskWithItems = QuickTask & { items: QuickTaskItem[] };
