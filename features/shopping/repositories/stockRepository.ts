// ─── Stock Repository ───────────────────────────────────────────

import { eq } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { products, stockAdjustments } from '@/core/db/schema';
import type { DrizzleDB } from '@/core/db/client';
import type { Product, StockAdjustment } from '../types/shopping.types';
import { nowISO } from '@/core/utils/date';

export class StockRepository extends BaseRepository<typeof products> {
  constructor(db: DrizzleDB) {
    super(db, products);
  }

  /** Adjust stock quantity and log the adjustment */
  async adjustStock(
    productId: number,
    newQuantity: number,
    adjustmentType: 'manual' | 'purchase' | 'consumption',
    reason?: string
  ): Promise<void> {
    const product = await this.findById(productId) as Product | undefined;
    if (!product) return;

    const now = nowISO();

    await this.db.update(products)
      .set({ stockQuantity: newQuantity, updatedAt: now })
      .where(eq(products.id, productId));

    await this.db.insert(stockAdjustments).values({
      productId,
      prevQuantity: product.stockQuantity,
      newQuantity,
      adjustmentType,
      reason,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Get all products with low stock */
  async getLowStockProducts(): Promise<Product[]> {
    const all = await this.db.select().from(products);
    return all.filter(p =>
      p.lowStockThreshold !== null && p.stockQuantity <= p.lowStockThreshold
    );
  }

  /** Get stock adjustment history for a product */
  async getAdjustmentHistory(productId: number): Promise<StockAdjustment[]> {
    return this.db
      .select()
      .from(stockAdjustments)
      .where(eq(stockAdjustments.productId, productId));
  }
}
