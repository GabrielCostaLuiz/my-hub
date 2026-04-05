// ─── Bills Types ────────────────────────────────────────────────

import type { bills, billPayments } from '@/core/db/schema';

// Inferred from Drizzle schema
export type Bill = typeof bills.$inferSelect;
export type BillInsert = typeof bills.$inferInsert;

export type BillPayment = typeof billPayments.$inferSelect;
export type BillPaymentInsert = typeof billPayments.$inferInsert;

// Domain types
export interface BillOccurrence {
  bill: Bill;
  month: string;
  installmentNumber?: number;
  installmentTotal?: number;
  payment?: BillPayment;
  status: 'pending' | 'paid' | 'overdue';
}

export interface CreateBillInput {
  name: string;
  amount: number;
  recurrenceType: 'recurring' | 'installment';
  installmentCount?: number;
  startMonth: string;
  dueDay?: number;
  category?: string;
  notes?: string;
}
