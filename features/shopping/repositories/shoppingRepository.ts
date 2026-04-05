// ─── Shopping Repository ────────────────────────────────────────

import { eq, desc, and, sql } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { products, productMarketPrices, shoppingLists, shoppingListItems, stockAdjustments } from '@/core/db/schema';
import type { DrizzleDB } from '@/core/db/client';
import type {
  Product,
  ProductMarketPrice,
  ShoppingList,
  ShoppingListItem,
  ShoppingListInsert,
  ShoppingListItemInsert,
  CreateProductInput,
  AddListItemInput,
  ShoppingListExtended,
} from '../types/shopping.types';
import { nowISO } from '@/core/utils/date';

export class ShoppingRepository extends BaseRepository<typeof shoppingLists> {
  constructor(db: DrizzleDB) {
    super(db, shoppingLists);
  }

  // ───────────────── LISTS ─────────────────

  /** Get all active shopping lists with counts */
  async getActiveLists(): Promise<ShoppingListExtended[]> {
    return this.db
      .select({
        id: shoppingLists.id,
        name: shoppingLists.name,
        status: shoppingLists.status,
        totalPaid: shoppingLists.totalPaid,
        notes: shoppingLists.notes,
        finalizedAt: shoppingLists.finalizedAt,
        createdAt: shoppingLists.createdAt,
        updatedAt: shoppingLists.updatedAt,
        itemCount: sql<number>`(SELECT count(*) FROM shopping_list_items WHERE list_id = shopping_lists.id)`.mapWith(Number),
        checkedCount: sql<number>`(SELECT count(*) FROM shopping_list_items WHERE list_id = shopping_lists.id AND checked = 1)`.mapWith(Number),
        totalValue: sql<number>`(SELECT sum(COALESCE(actual_price, reference_price, 0) * quantity) FROM shopping_list_items WHERE list_id = shopping_lists.id)`.mapWith(Number),
      })
      .from(shoppingLists)
      .where(sql`${shoppingLists.status} IN ('active', 'inactive')`)
      .orderBy(desc(shoppingLists.createdAt));
  }

  /** Get finalized lists (history) with counts */
  async getFinalizedLists(): Promise<ShoppingListExtended[]> {
    return this.db
      .select({
        id: shoppingLists.id,
        name: shoppingLists.name,
        status: shoppingLists.status,
        totalPaid: shoppingLists.totalPaid,
        notes: shoppingLists.notes,
        finalizedAt: shoppingLists.finalizedAt,
        createdAt: shoppingLists.createdAt,
        updatedAt: shoppingLists.updatedAt,
        itemCount: sql<number>`(SELECT count(*) FROM shopping_list_items WHERE list_id = shopping_lists.id)`.mapWith(Number),
        totalValue: sql<number>`(SELECT sum(actual_price * quantity) FROM shopping_list_items WHERE list_id = shopping_lists.id AND purchased = 1)`.mapWith(Number),
      })
      .from(shoppingLists)
      .where(eq(shoppingLists.status, 'finalized'))
      .orderBy(desc(shoppingLists.finalizedAt));
  }

  /** Create a new shopping list */
  async createList(name: string): Promise<ShoppingList> {
    const now = nowISO();
    const result = await this.db.insert(shoppingLists).values({
      name,
      status: 'inactive',
      createdAt: now,
      updatedAt: now,
    }).returning();
    return result[0] as ShoppingList;
  }

  /** Delete a shopping list and its items */
  async deleteList(listId: number): Promise<void> {
    await this.db.delete(shoppingListItems).where(eq(shoppingListItems.listId, listId));
    await this.db.delete(shoppingLists).where(eq(shoppingLists.id, listId));
  }

  /** Finalize a list (irreversible) */
  async finalizeList(listId: number, notes?: string): Promise<void> {
    const now = nowISO();

    // Get checked items to calculate total
    const items = await this.getListItems(listId);
    const checkedItems = items.filter(i => i.checked === 1);
    const total = checkedItems.reduce(
      (sum, item) => sum + ((item.actualPrice ?? item.referencePrice ?? 0) * item.quantity),
      0
    );

    // Mark checked items as purchased
    for (const item of checkedItems) {
      await this.db
        .update(shoppingListItems)
        .set({ purchased: 1, updatedAt: now })
        .where(eq(shoppingListItems.id, item.id));
    }

    // Update original list back to inactive, so it can be reused later
    await this.db
      .update(shoppingLists)
      .set({
        status: 'inactive',
        updatedAt: now,
      })
      .where(eq(shoppingLists.id, listId));

    // Create a copy of the list specifically for History
    const historyList = await this.db.insert(shoppingLists).values({
      name: `${(await this.findById(listId))?.name ?? 'Lista'}`,
      status: 'finalized',
      totalPaid: total,
      notes: notes ?? null,
      finalizedAt: now,
      createdAt: now,
      updatedAt: now,
    }).returning();
    
    const historyListId = historyList[0].id;

    for (const item of items) {
      await this.db.insert(shoppingListItems).values({
        listId: historyListId,
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        quantityUnit: item.quantityUnit,
        referencePrice: item.referencePrice,
        actualPrice: item.actualPrice,
        checked: item.checked,
        purchased: item.checked === 1 ? 1 : 0,
        notes: item.notes,
        sortOrder: item.sortOrder,
        createdAt: now,
        updatedAt: now,
      });

      if (item.productId && item.checked === 1) {
        const product = await this.db
          .select()
          .from(products)
          .where(eq(products.id, item.productId));

        if (product[0]) {
          const prev = product[0].stockQuantity;
          const newQty = prev + item.quantity;

          await this.db
            .update(products)
            .set({ stockQuantity: newQty, updatedAt: now })
            .where(eq(products.id, item.productId));

          await this.db.insert(stockAdjustments).values({
            productId: item.productId,
            prevQuantity: prev,
            newQuantity: newQty,
            adjustmentType: 'purchase',
            reason: `Compra finalizada - Lista #${listId}`,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    }
  }

  /** Start shopping: mark as active and reset item checked state */
  async startShopping(listId: number): Promise<void> {
    const now = nowISO();
    
    await this.db
      .update(shoppingLists)
      .set({ status: 'active', updatedAt: now })
      .where(eq(shoppingLists.id, listId));

    await this.db
      .update(shoppingListItems)
      .set({ checked: 0, purchased: 0, actualPrice: null, updatedAt: now })
      .where(eq(shoppingListItems.listId, listId));
  }

  /** Cancel shopping: mark as inactive and reset item checked state */
  async cancelShopping(listId: number): Promise<void> {
    const now = nowISO();
    
    await this.db
      .update(shoppingLists)
      .set({ status: 'inactive', updatedAt: now })
      .where(eq(shoppingLists.id, listId));

    await this.db
      .update(shoppingListItems)
      .set({ checked: 0, purchased: 0, actualPrice: null, updatedAt: now })
      .where(eq(shoppingListItems.listId, listId));
  }

  /** Clone a finalized list as a new active list ("Use as base") */
  async cloneListAsBase(sourceListId: number): Promise<ShoppingList> {
    const sourceItems = await this.getListItems(sourceListId);
    const sourceList = await this.findById(sourceListId) as ShoppingList | undefined;
    const now = nowISO();

    const newList = await this.db.insert(shoppingLists).values({
      name: `${sourceList?.name ?? 'Lista'} (cópia)`,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }).returning();

    const newListId = (newList[0] as ShoppingList).id;

    for (const item of sourceItems) {
      // Fetch fresh reference_price from product catalog if linked
      let referencePrice = item.referencePrice;
      if (item.productId) {
        const product = await this.db
          .select()
          .from(products)
          .where(eq(products.id, item.productId));
        if (product[0]) {
          referencePrice = product[0].basePrice;
        }
      }

      await this.db.insert(shoppingListItems).values({
        listId: newListId,
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        quantityUnit: item.quantityUnit,
        referencePrice,
        actualPrice: null,
        checked: 0,
        purchased: 0,
        sortOrder: item.sortOrder,
        createdAt: now,
        updatedAt: now,
      });
    }

    return newList[0] as ShoppingList;
  }

  // ───────────────── LIST ITEMS ─────────────────

  /** Get items for a list */
  async getListItems(listId: number): Promise<ShoppingListItem[]> {
    return this.db
      .select()
      .from(shoppingListItems)
      .where(eq(shoppingListItems.listId, listId))
      .orderBy(shoppingListItems.sortOrder);
  }

  /** Add item to list */
  async addItemToList(listId: number, item: AddListItemInput): Promise<ShoppingListItem> {
    const now = nowISO();
    // Get current max sort order
    const existing = await this.getListItems(listId);
    const maxSort = existing.length > 0
      ? Math.max(...existing.map(i => i.sortOrder))
      : 0;

    const result = await this.db.insert(shoppingListItems).values({
      listId,
      productId: item.productId ?? null,
      name: item.name,
      quantity: item.quantity ?? 1,
      quantityUnit: item.quantityUnit ?? null,
      referencePrice: item.referencePrice ?? null,
      actualPrice: null,
      checked: 0,
      purchased: 0,
      sortOrder: maxSort + 1,
      createdAt: now,
      updatedAt: now,
    }).returning();
    return result[0] as ShoppingListItem;
  }

  /** Toggle item checked status */
  async toggleItemChecked(itemId: number): Promise<void> {
    const item = await this.db
      .select()
      .from(shoppingListItems)
      .where(eq(shoppingListItems.id, itemId));

    if (item[0]) {
      await this.db
        .update(shoppingListItems)
        .set({
          checked: item[0].checked === 1 ? 0 : 1,
          updatedAt: nowISO(),
        })
        .where(eq(shoppingListItems.id, itemId));
    }
  }

  /** Mark an item as skipped (-1) or unchecked (0) */
  async skipItem(itemId: number, isSkipped: boolean): Promise<void> {
    const now = nowISO();
    await this.db
      .update(shoppingListItems)
      .set({ checked: isSkipped ? -1 : 0, updatedAt: now })
      .where(eq(shoppingListItems.id, itemId));
  }

  /** Update actual price for an item */
  async updateItemPrice(itemId: number, actualPrice: number | null): Promise<void> {
    await this.db.update(shoppingListItems)
      .set({ actualPrice, updatedAt: nowISO() })
      .where(eq(shoppingListItems.id, itemId));
  }

  /** Update notes for a skipped item */
  async updateItemNotes(itemId: number, notes: string | null): Promise<void> {
    await this.db.update(shoppingListItems)
      .set({ notes, updatedAt: nowISO() })
      .where(eq(shoppingListItems.id, itemId));
  }

  /** Remove item from list */
  async removeItemFromList(itemId: number): Promise<void> {
    await this.db
      .delete(shoppingListItems)
      .where(eq(shoppingListItems.id, itemId));
  }

  /** Update item quantity */
  async updateItemQuantity(itemId: number, quantity: number): Promise<void> {
    await this.db
      .update(shoppingListItems)
      .set({ quantity, updatedAt: nowISO() })
      .where(eq(shoppingListItems.id, itemId));
  }

  // ───────────────── PRODUCTS / CATALOG ─────────────────

  /** Get all products (catalog) */
  async getAllProducts(): Promise<Product[]> {
    return this.db
      .select()
      .from(products)
      .orderBy(products.name);
  }

  /** Create a product */
  async createProduct(data: CreateProductInput): Promise<Product> {
    const now = nowISO();
    const result = await this.db.insert(products).values({
      name: data.name,
      category: data.category ?? null,
      stockUnit: data.stockUnit,
      stockQuantity: data.stockQuantity ?? 0,
      basePrice: data.basePrice ?? null,
      notes: data.notes ?? null,
      lowStockThreshold: data.lowStockThreshold ?? null,
      createdAt: now,
      updatedAt: now,
    }).returning();
    return result[0] as Product;
  }

  /** Update a product */
  async updateProduct(id: number, data: Partial<CreateProductInput>): Promise<void> {
    await this.db
      .update(products)
      .set({ ...data, updatedAt: nowISO() } as any)
      .where(eq(products.id, id));
  }

  /** Delete a product */
  async deleteProduct(id: number): Promise<void> {
    // Also delete related market prices
    await this.db.delete(productMarketPrices).where(eq(productMarketPrices.productId, id));
    await this.db.delete(products).where(eq(products.id, id));
  }

  // ───────────────── MARKET PRICES ─────────────────

  /** Get market prices for a product */
  async getMarketPrices(productId: number): Promise<ProductMarketPrice[]> {
    return this.db
      .select()
      .from(productMarketPrices)
      .where(eq(productMarketPrices.productId, productId));
  }

  /** Add market price */
  async addMarketPrice(productId: number, marketName: string, price: number): Promise<ProductMarketPrice> {
    const now = nowISO();
    const result = await this.db.insert(productMarketPrices).values({
      productId,
      marketName,
      price,
      createdAt: now,
      updatedAt: now,
    }).returning();
    return result[0] as ProductMarketPrice;
  }

  /** Delete market price */
  async deleteMarketPrice(id: number): Promise<void> {
    await this.db.delete(productMarketPrices).where(eq(productMarketPrices.id, id));
  }

  // ───────────────── ANALYTICS ─────────────────

  /** Get all products with their market prices (for compare screen) */
  async getProductsWithMarketPrices(): Promise<(Product & { marketPrices: ProductMarketPrice[] })[]> {
    const allProducts = await this.getAllProducts();
    const allMarketPrices = await this.db.select().from(productMarketPrices);

    return allProducts.map(product => ({
      ...product,
      marketPrices: allMarketPrices.filter(mp => mp.productId === product.id),
    }));
  }

  /** Get purchase history for a specific product (from finalized lists) */
  async getPurchaseHistoryForProduct(productId: number): Promise<{
    price: number;
    date: string;
    listName: string;
  }[]> {
    const items = await this.db
      .select()
      .from(shoppingListItems)
      .where(
        and(
          eq(shoppingListItems.productId, productId),
          eq(shoppingListItems.purchased, 1)
        )
      );

    const history: { price: number; date: string; listName: string }[] = [];

    for (const item of items) {
      const list = await this.db
        .select()
        .from(shoppingLists)
        .where(eq(shoppingLists.id, item.listId));

      if (list[0] && list[0].status === 'finalized') {
        history.push({
          price: item.actualPrice ?? item.referencePrice ?? 0,
          date: list[0].finalizedAt ?? list[0].createdAt,
          listName: list[0].name,
        });
      }
    }

    return history.sort((a, b) => b.date.localeCompare(a.date));
  }

  /** Get count of items in a list */
  async getListItemCount(listId: number): Promise<{ total: number; checked: number }> {
    const items = await this.getListItems(listId);
    return {
      total: items.length,
      checked: items.filter(i => i.checked === 1).length,
    };
  }

  /** Count low stock products */
  async getLowStockCount(): Promise<number> {
    const allProducts = await this.db.select().from(products);
    return allProducts.filter(
      p => p.lowStockThreshold !== null && p.stockQuantity <= p.lowStockThreshold
    ).length;
  }

  /** Get distinct categories from products */
  async getCategories(): Promise<string[]> {
    const allProducts = await this.db.select().from(products);
    const cats = allProducts
      .map(p => p.category)
      .filter((c): c is string => c !== null && c !== undefined && c.length > 0);
    return [...new Set(cats)].sort();
  }
}
