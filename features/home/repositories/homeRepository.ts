import { eq, asc, desc } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { quickTasks, quickTaskItems, quickNotes } from '@/core/db/schema';
import type { 
    QuickTask, 
    QuickNote, 
    QuickTaskItem, 
    QuickTaskWithItems 
} from '../types/home.types';

export class HomeRepository {
  private taskRepo: BaseRepository<typeof quickTasks>;
  private taskItemRepo: BaseRepository<typeof quickTaskItems>;
  private noteRepo: BaseRepository<typeof quickNotes>;

  constructor(private db: any) {
    this.taskRepo = new BaseRepository(db, quickTasks);
    this.taskItemRepo = new BaseRepository(db, quickTaskItems);
    this.noteRepo = new BaseRepository(db, quickNotes);
  }

  // Task Lists
  async getTaskLists(): Promise<QuickTaskWithItems[]> {
    const lists = await this.db
      .select()
      .from(quickTasks)
      .orderBy(desc(quickTasks.createdAt));

    const withItems: QuickTaskWithItems[] = [];

    for (const list of lists) {
      const items = await this.db
        .select()
        .from(quickTaskItems)
        .where(eq(quickTaskItems.taskId, list.id))
        .orderBy(asc(quickTaskItems.completed), asc(quickTaskItems.createdAt));
      
      withItems.push({ ...list, items });
    }

    return withItems;
  }

  async createTaskList(title: string): Promise<QuickTask> {
    const now = new Date().toISOString();
    return await this.taskRepo.create({
      title,
      createdAt: now,
      updatedAt: now,
    });
  }

  async deleteTaskList(id: number): Promise<void> {
    await this.db.delete(quickTaskItems).where(eq(quickTaskItems.taskId, id));
    await this.taskRepo.deleteById(id);
  }

  // Task Items
  async addTaskItem(taskId: number, text: string): Promise<QuickTaskItem> {
    const now = new Date().toISOString();
    return await this.taskItemRepo.create({
      taskId,
      text,
      completed: 0,
      createdAt: now,
      updatedAt: now,
    });
  }

  async toggleTaskItem(id: number): Promise<void> {
    const item = await this.taskItemRepo.findById(id);
    if (!item) return;
    await this.taskItemRepo.update(id, {
      completed: item.completed === 1 ? 0 : 1,
      updatedAt: new Date().toISOString(),
    });
  }

  async deleteTaskItem(id: number): Promise<void> {
    await this.taskItemRepo.deleteById(id);
  }

  // Notes
  async getNotes(): Promise<QuickNote[]> {
    return await this.db
      .select()
      .from(quickNotes)
      .orderBy(desc(quickNotes.createdAt));
  }

  async createNote(title: string, content: string): Promise<QuickNote> {
    const now = new Date().toISOString();
    return await this.noteRepo.create({
      title,
      content,
      createdAt: now,
      updatedAt: now,
    });
  }

  async updateNote(id: number, title: string, content: string): Promise<void> {
    await this.noteRepo.update(id, {
      title,
      content,
      updatedAt: new Date().toISOString(),
    });
  }

  async deleteNote(id: number): Promise<void> {
    await this.noteRepo.deleteById(id);
  }
}
