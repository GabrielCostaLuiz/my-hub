// ─── Shopping Store ─────────────────────────────────────────────
// Zustand facade between UI and ShoppingRepository.

import { create } from 'zustand';
import { getFactory } from '@/core/db/factory';
import type {
  ShoppingList,
  ShoppingListExtended,
  ShoppingListItem,
  Product,
  ProductWithPrices,
  ProductMarketPrice,
  CreateProductInput,
  AddListItemInput,
} from '../types/shopping.types';

// Default categories + user can add custom ones
export const DEFAULT_CATEGORIES = [
  'Proteínas',
  'Laticínios',
  'Grãos e Cereais',
  'Frutas e Verduras',
  'Bebidas',
  'Higiene',
  'Limpeza',
  'Temperos',
  'Congelados',
  'Padaria',
  'Outros',
] as const;

interface ShoppingState {
  // Lists
  activeLists: ShoppingListExtended[];
  finalizedLists: ShoppingListExtended[];
  currentListItems: ShoppingListItem[];
  currentListId: number | null;

  // Catalog
  catalog: ProductWithPrices[];
  categories: string[];
  productMarketPrices: Record<number, ProductMarketPrice[]>;

  // UI
  isLoading: boolean;

  // ─── List Actions ────────────────────
  loadActiveLists: () => Promise<void>;
  loadFinalizedLists: () => Promise<void>;
  createList: (name: string) => Promise<ShoppingList | null>;
  loadListDetail: (listId: number) => Promise<void>;
  addItemToList: (listId: number, item: AddListItemInput) => Promise<void>;
  toggleItem: (itemId: number) => Promise<void>;
  updateItemPrice: (itemId: number, actualPrice: number) => Promise<void>;
  updateItemNotes: (itemId: number, notes: string) => Promise<void>;
  updateItemQuantity: (itemId: number, qty: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  skipItem: (itemId: number, isSkipped: boolean) => Promise<void>;
  finalizeList: (listId: number, notes?: string) => Promise<void>;
  startShopping: (listId: number) => Promise<void>;
  cancelShopping: (listId: number) => Promise<void>;
  deleteList: (listId: number) => Promise<void>;
  cloneList: (listId: number) => Promise<ShoppingList | null>;
  deleteMultipleLists: (ids: number[]) => Promise<void>;

  // ─── Catalog Actions ─────────────────
  loadCatalog: () => Promise<void>;
  createProduct: (data: CreateProductInput) => Promise<Product | null>;
  updateProduct: (id: number, data: Partial<CreateProductInput>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  loadMarketPrices: (productId: number) => Promise<void>;
  addMarketPrice: (productId: number, marketName: string, price: number) => Promise<void>;
  removeMarketPrice: (id: number, productId: number) => Promise<void>;
  deleteMultipleProducts: (ids: number[]) => Promise<void>;

  // ─── Helpers ─────────────────────────
  getRunningTotal: () => { checked: number; unchecked: number; total: number };
}

export const useShoppingStore = create<ShoppingState>((set, get) => ({
  activeLists: [],
  finalizedLists: [],
  currentListItems: [],
  currentListId: null,
  catalog: [],
  categories: [...DEFAULT_CATEGORIES],
  productMarketPrices: {},
  isLoading: false,

  // ───────────────── LIST ACTIONS ─────────────────

  loadActiveLists: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      const lists = await repo.getActiveLists();
      set({ activeLists: lists });
    } finally {
      set({ isLoading: false });
    }
  },

  loadFinalizedLists: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      const lists = await repo.getFinalizedLists();
      set({ finalizedLists: lists });
    } finally {
      set({ isLoading: false });
    }
  },

  createList: async (name: string) => {
    try {
      const repo = getFactory().createShoppingRepository();
      const list = await repo.createList(name);
      await get().loadActiveLists();
      return list;
    } catch {
      return null;
    }
  },

  loadListDetail: async (listId: number) => {
    set({ isLoading: true, currentListId: listId });
    try {
      const repo = getFactory().createShoppingRepository();
      const items = await repo.getListItems(listId);
      set({ currentListItems: items });
    } finally {
      set({ isLoading: false });
    }
  },

  addItemToList: async (listId: number, item: AddListItemInput) => {
    const repo = getFactory().createShoppingRepository();
    await repo.addItemToList(listId, item);
    await get().loadListDetail(listId);
    await get().loadActiveLists();
  },

  toggleItem: async (itemId: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.toggleItemChecked(itemId);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
      await get().loadActiveLists();
    }
  },

  updateItemPrice: async (itemId: number, actualPrice: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.updateItemPrice(itemId, actualPrice);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
      await get().loadActiveLists();
    }
  },

  updateItemNotes: async (itemId: number, notes: string) => {
    const repo = getFactory().createShoppingRepository();
    await repo.updateItemNotes(itemId, notes);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
    }
  },

  updateItemQuantity: async (itemId: number, qty: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.updateItemQuantity(itemId, qty);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
      await get().loadActiveLists();
    }
  },

  removeItem: async (itemId: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.removeItemFromList(itemId);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
      await get().loadActiveLists();
    }
  },

  skipItem: async (itemId: number, isSkipped: boolean) => {
    const repo = getFactory().createShoppingRepository();
    await repo.skipItem(itemId, isSkipped);
    const listId = get().currentListId;
    if (listId) {
      await get().loadListDetail(listId);
      await get().loadActiveLists();
    }
  },

  finalizeList: async (listId: number, notes?: string) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      await repo.finalizeList(listId, notes);
      await get().loadActiveLists();
      await get().loadFinalizedLists();
      // Refresh catalog stock quantities
      await get().loadCatalog();
      await get().loadListDetail(listId);
    } finally {
      set({ isLoading: false });
    }
  },

  startShopping: async (listId: number) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      await repo.startShopping(listId);
      await get().loadActiveLists();
      await get().loadListDetail(listId);
    } finally {
      set({ isLoading: false });
    }
  },

  cancelShopping: async (listId: number) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      await repo.cancelShopping(listId);
      await get().loadActiveLists();
      await get().loadListDetail(listId);
    } finally {
      set({ isLoading: false });
    }
  },

  deleteList: async (listId: number) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      await repo.deleteList(listId);
      await get().loadActiveLists();
      await get().loadFinalizedLists();
    } finally {
      set({ isLoading: false });
    }
  },

  cloneList: async (listId: number) => {
    try {
      const repo = getFactory().createShoppingRepository();
      const newList = await repo.cloneListAsBase(listId);
      await get().loadActiveLists();
      return newList;
    } catch {
      return null;
    }
  },

  deleteMultipleLists: async (ids: number[]) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      for (const id of ids) {
        await repo.deleteList(id);
      }
      await get().loadActiveLists();
      await get().loadFinalizedLists();
    } finally {
      set({ isLoading: false });
    }
  },

  // ───────────────── CATALOG ACTIONS ─────────────────

  loadCatalog: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      const [allWithPrices, dbCategories] = await Promise.all([
        repo.getProductsWithMarketPrices(),
        repo.getCategories(),
      ]);

      // Merge default + user categories
      const merged = [...new Set([...DEFAULT_CATEGORIES, ...dbCategories])].sort();

      set({ catalog: allWithPrices, categories: merged });
    } finally {
      set({ isLoading: false });
    }
  },

  createProduct: async (data: CreateProductInput) => {
    try {
      const repo = getFactory().createShoppingRepository();
      const product = await repo.createProduct(data);
      await get().loadCatalog();
      return product;
    } catch {
      return null;
    }
  },

  updateProduct: async (id: number, data: Partial<CreateProductInput>) => {
    const repo = getFactory().createShoppingRepository();
    await repo.updateProduct(id, data);
    await get().loadCatalog();
  },

  deleteProduct: async (id: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.deleteProduct(id);
    await get().loadCatalog();
  },

  loadMarketPrices: async (productId: number) => {
    const repo = getFactory().createShoppingRepository();
    const prices = await repo.getMarketPrices(productId);
    set(state => ({
      productMarketPrices: { ...state.productMarketPrices, [productId]: prices },
    }));
  },

  addMarketPrice: async (productId: number, marketName: string, price: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.addMarketPrice(productId, marketName, price);
    await get().loadMarketPrices(productId);
  },

  removeMarketPrice: async (id: number, productId: number) => {
    const repo = getFactory().createShoppingRepository();
    await repo.deleteMarketPrice(id);
    await get().loadMarketPrices(productId);
  },

  deleteMultipleProducts: async (ids: number[]) => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createShoppingRepository();
      for (const id of ids) {
        await repo.deleteProduct(id);
      }
      await get().loadCatalog();
    } finally {
      set({ isLoading: false });
    }
  },

  // ───────────────── HELPERS ─────────────────

  getRunningTotal: () => {
    const items = get().currentListItems;
    const checked = items
      .filter(i => i.checked === 1)
      .reduce((sum, i) => sum + ((i.actualPrice ?? i.referencePrice ?? 0) * i.quantity), 0);
    const unchecked = items
      .filter(i => i.checked !== 1)
      .reduce((sum, i) => sum + ((i.referencePrice ?? 0) * i.quantity), 0);
    return { checked, unchecked, total: checked + unchecked };
  },
}));
