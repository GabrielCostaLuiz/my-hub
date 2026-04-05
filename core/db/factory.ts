// ─── Repository Factory ─────────────────────────────────────────
// Centralizes creation of all feature repositories.

import type { DrizzleDB } from './client';
import { DietRepository } from '@/features/diet/repositories/dietRepository';
import { ShoppingRepository } from '@/features/shopping/repositories/shoppingRepository';
import { StockRepository } from '@/features/shopping/repositories/stockRepository';
import { BillsRepository } from '@/features/bills/repositories/billsRepository';
import { WorkoutRepository } from '@/features/workout/repositories/workoutRepository';
import { HomeRepository } from '@/features/home/repositories/homeRepository';

export class RepositoryFactory {
  constructor(private db: DrizzleDB) {}

  createDietRepository(): DietRepository {
    return new DietRepository(this.db);
  }

  createShoppingRepository(): ShoppingRepository {
    return new ShoppingRepository(this.db);
  }

  createStockRepository(): StockRepository {
    return new StockRepository(this.db);
  }

  createBillsRepository(): BillsRepository {
    return new BillsRepository(this.db);
  }

  createWorkoutRepository(): WorkoutRepository {
    return new WorkoutRepository(this.db);
  }

  createHomeRepository(): HomeRepository {
    return new HomeRepository(this.db);
  }
}

// Singleton factory instance — initialized after DB is ready
let _factory: RepositoryFactory | null = null;

export function initFactory(db: DrizzleDB): RepositoryFactory {
  _factory = new RepositoryFactory(db);
  return _factory;
}

export function getFactory(): RepositoryFactory {
  if (!_factory) {
    throw new Error('RepositoryFactory not initialized. Call initFactory(db) first.');
  }
  return _factory;
}
