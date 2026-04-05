// ─── Shopping & Stock Types ─────────────────────────────────────

import type { products, productMarketPrices, shoppingLists, shoppingListItems, stockAdjustments } from '@/core/db/schema';

// Inferred from Drizzle schema
export type Product = typeof products.$inferSelect;
export type ProductInsert = typeof products.$inferInsert;

export type ProductMarketPrice = typeof productMarketPrices.$inferSelect;
export type ProductMarketPriceInsert = typeof productMarketPrices.$inferInsert;

export type ShoppingList = typeof shoppingLists.$inferSelect;
export type ShoppingListInsert = typeof shoppingLists.$inferInsert;

export type ShoppingListItem = typeof shoppingListItems.$inferSelect;
export type ShoppingListItemInsert = typeof shoppingListItems.$inferInsert;

export type StockAdjustment = typeof stockAdjustments.$inferSelect;
export type StockAdjustmentInsert = typeof stockAdjustments.$inferInsert;

// Domain types
export interface ShoppingListExtended extends ShoppingList {
  itemCount?: number;
  checkedCount?: number;
  totalValue?: number;
}

export type ProductWithPrices = Product & { marketPrices: ProductMarketPrice[] };

export interface StockItem extends ProductWithPrices {}

export type StockLevel = 'ok' | 'medium' | 'low' | 'empty';

export interface CreateProductInput {
  name: string;
  category?: string;
  stockUnit: string;
  stockQuantity?: number;
  basePrice?: number;
  notes?: string;
  lowStockThreshold?: number;
}

export interface AddListItemInput {
  productId?: number;
  name: string;
  quantity?: number;
  quantityUnit?: string;
  referencePrice?: number;
}

export function getStockLevel(quantity: number, threshold: number | null): StockLevel {
  if (quantity <= 0) return 'empty';
  if (threshold === null) return 'ok';
  if (quantity <= threshold) return 'low';
  if (quantity <= threshold * 2) return 'medium';
  return 'ok';
}
