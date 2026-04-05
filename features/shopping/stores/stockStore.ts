// ─── Stock Store ────────────────────────────────────────────────
// Zustand facade for stock-related operations.

import { create } from 'zustand';
import { getFactory } from '@/core/db/factory';
import type { Product, StockAdjustment } from '../types/shopping.types';

export interface StockDeduction {
  productId: number;
  amount: number;
  unit: string;
}

interface StockState {
  items: Product[];
  adjustmentHistory: Record<number, StockAdjustment[]>;
  isLoading: boolean;

  loadStock: () => Promise<void>;
  adjustStock: (productId: number, newQty: number, reason?: string) => Promise<void>;
  deductStock: (deductions: StockDeduction[], consumptionLogId: number) => Promise<void>;
  loadAdjustmentHistory: (productId: number) => Promise<void>;
  getLowStockItems: () => Product[];
}

export const useStockStore = create<StockState>((set, get) => ({
  items: [],
  adjustmentHistory: {},
  isLoading: false,

  loadStock: async () => {
    set({ isLoading: true });
    try {
      const repo = getFactory().createStockRepository();
      const allProducts = await repo.findAll();
      set({ items: allProducts as Product[] });
    } finally {
      set({ isLoading: false });
    }
  },

  adjustStock: async (productId: number, newQty: number, reason?: string) => {
    const repo = getFactory().createStockRepository();
    await repo.adjustStock(productId, newQty, 'manual', reason);
    await get().loadStock();
  },

  deductStock: async (deductions: StockDeduction[], _consumptionLogId: number) => {
    const repo = getFactory().createStockRepository();
    for (const d of deductions) {
      const product = (await repo.findById(d.productId)) as Product | undefined;
      if (product) {
        const newQty = product.stockQuantity - d.amount;
        // Rule 2: Negative stock is allowed
        await repo.adjustStock(d.productId, newQty, 'consumption');
      }
    }
    await get().loadStock();
  },

  loadAdjustmentHistory: async (productId: number) => {
    const repo = getFactory().createStockRepository();
    const history = await repo.getAdjustmentHistory(productId);
    set(state => ({
      adjustmentHistory: { ...state.adjustmentHistory, [productId]: history },
    }));
  },

  getLowStockItems: () => {
    return get().items.filter(
      p => p.lowStockThreshold !== null && p.stockQuantity <= (p.lowStockThreshold ?? 0)
    );
  },
}));
