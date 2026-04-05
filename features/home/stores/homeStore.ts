import { create } from 'zustand';
import { getFactory } from '@/core/db/factory';
import type { QuickTask, QuickNote, QuickTaskWithItems } from '../types/home.types';

interface HomeState {
  taskLists: QuickTaskWithItems[];
  notes: QuickNote[];
  isLoading: boolean;

  // Task Actions
  loadTaskLists: () => Promise<void>;
  createTaskList: (title: string) => Promise<void>;
  deleteTaskList: (id: number) => Promise<void>;
  addTaskItem: (taskId: number, text: string) => Promise<void>;
  toggleTaskItem: (itemId: number) => Promise<void>;
  deleteTaskItem: (itemId: number) => Promise<void>;

  // Note Actions
  loadNotes: () => Promise<void>;
  createNote: (title: string, content: string) => Promise<void>;
  updateNote: (id: number, title: string, content: string) => Promise<void>;
  deleteNote: (id: number) => Promise<void>;
}

export const useHomeStore = create<HomeState>((set, get) => ({
  taskLists: [],
  notes: [],
  isLoading: false,

  loadTaskLists: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createHomeRepository();
      const taskLists = await repo.getTaskLists();
      set({ taskLists });
    } finally {
      set({ isLoading: false });
    }
  },

  createTaskList: async (title: string) => {
    const repo = getFactory().createHomeRepository();
    await repo.createTaskList(title);
    await get().loadTaskLists();
  },

  deleteTaskList: async (id: number) => {
    const repo = getFactory().createHomeRepository();
    await repo.deleteTaskList(id);
    await get().loadTaskLists();
  },

  addTaskItem: async (taskId: number, text: string) => {
    const repo = getFactory().createHomeRepository();
    await repo.addTaskItem(taskId, text);
    await get().loadTaskLists();
  },

  toggleTaskItem: async (itemId: number) => {
    const repo = getFactory().createHomeRepository();
    await repo.toggleTaskItem(itemId);
    await get().loadTaskLists();
  },

  deleteTaskItem: async (itemId: number) => {
    const repo = getFactory().createHomeRepository();
    await repo.deleteTaskItem(itemId);
    await get().loadTaskLists();
  },

  loadNotes: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createHomeRepository();
      const notes = await repo.getNotes();
      set({ notes });
    } finally {
      set({ isLoading: false });
    }
  },

  createNote: async (title: string, content: string) => {
    const repo = getFactory().createHomeRepository();
    await repo.createNote(title, content);
    await get().loadNotes();
  },

  updateNote: async (id: number, title: string, content: string) => {
    const repo = getFactory().createHomeRepository();
    await repo.updateNote(id, title, content);
    await get().loadNotes();
  },

  deleteNote: async (id: number) => {
    const repo = getFactory().createHomeRepository();
    await repo.deleteNote(id);
    await get().loadNotes();
  },
}));
