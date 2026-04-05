// ─── Base Repository ────────────────────────────────────────────
// Generic repository with CRUD operations for any Drizzle table.
// All feature repositories extend this.

import { eq } from 'drizzle-orm';
import type { DrizzleDB } from './client';
import type { SQLiteTable, TableConfig } from 'drizzle-orm/sqlite-core';

export class BaseRepository<
  TTable extends SQLiteTable<TableConfig>,
  TSelect extends Record<string, unknown> = TTable['$inferSelect'],
  TInsert extends Record<string, unknown> = TTable['$inferInsert'],
> {
  constructor(
    protected db: DrizzleDB,
    protected table: TTable
  ) {}

  async findAll(): Promise<TSelect[]> {
    const result = await this.db.select().from(this.table);
    return result as TSelect[];
  }

  async findById(id: number): Promise<TSelect | undefined> {
    const idColumn = (this.table as Record<string, unknown>)['id'] as ReturnType<typeof eq>;
    const result = await this.db
      .select()
      .from(this.table)
      .where(eq(idColumn, id));
    return result[0] as TSelect | undefined;
  }

  async create(data: TInsert): Promise<TSelect> {
    const result = await this.db.insert(this.table).values(data as never).returning();
    return result[0] as TSelect;
  }

  async update(id: number, data: Partial<TInsert>): Promise<void> {
    const idColumn = (this.table as Record<string, unknown>)['id'] as ReturnType<typeof eq>;
    await this.db
      .update(this.table)
      .set(data as never)
      .where(eq(idColumn, id));
  }

  async deleteById(id: number): Promise<void> {
    const idColumn = (this.table as Record<string, unknown>)['id'] as ReturnType<typeof eq>;
    await this.db.delete(this.table).where(eq(idColumn, id));
  }
}
