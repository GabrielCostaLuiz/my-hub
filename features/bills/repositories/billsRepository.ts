// ─── Bills Repository ───────────────────────────────────────────

import { eq, and, desc } from 'drizzle-orm';
import { BaseRepository } from '@/core/db/repository';
import { bills, billPayments } from '@/core/db/schema';
import type { DrizzleDB } from '@/core/db/client';
import type { Bill, BillPayment, BillOccurrence } from '../types/bills.types';

export class BillsRepository extends BaseRepository<typeof bills> {
  constructor(db: DrizzleDB) {
    super(db, bills);
  }

  /** Get all active bills */
  async getActiveBills(): Promise<Bill[]> {
    return this.db
      .select()
      .from(bills)
      .where(eq(bills.isActive, 1))
      .orderBy(bills.name);
  }

  /** Get all bills (active + inactive) */
  async getAllBills(): Promise<Bill[]> {
    return this.db
      .select()
      .from(bills)
      .orderBy(desc(bills.createdAt));
  }

  /** Get payment record for a specific bill/month */
  async getPayment(billId: number, month: string): Promise<BillPayment | undefined> {
    const result = await this.db
      .select()
      .from(billPayments)
      .where(and(eq(billPayments.billId, billId), eq(billPayments.month, month)))
      .limit(1);
    return result[0];
  }

  /** Get all payments for a month */
  async getPaymentsForMonth(month: string): Promise<BillPayment[]> {
    return this.db
      .select()
      .from(billPayments)
      .where(eq(billPayments.month, month));
  }

  /** Compute bills that apply to a given month */
  getBillsForMonth(allBills: Bill[], month: string): BillOccurrence[] {
    return allBills
      .filter(bill => {
        if (bill.startMonth > month) return false;
        if (!bill.isActive && bill.recurrenceType === 'recurring') return false;

        if (bill.recurrenceType === 'installment' && bill.installmentCount) {
          const [sy, sm] = bill.startMonth.split('-').map(Number);
          const [ty, tm] = month.split('-').map(Number);
          const elapsed = (ty - sy) * 12 + (tm - sm);
          return elapsed >= 0 && elapsed < bill.installmentCount;
        }

        return true;
      })
      .map(bill => {
        let installmentNumber: number | undefined;
        let installmentTotal: number | undefined;

        if (bill.recurrenceType === 'installment' && bill.installmentCount) {
          const [sy, sm] = bill.startMonth.split('-').map(Number);
          const [ty, tm] = month.split('-').map(Number);
          installmentNumber = (ty - sy) * 12 + (tm - sm) + 1;
          installmentTotal = bill.installmentCount;
        }

        return {
          bill,
          month,
          installmentNumber,
          installmentTotal,
          status: 'pending' as const,
        };
      });
  }

  /** Count pending bills for a month */
  async getPendingCountForMonth(month: string): Promise<number> {
    const allBills = await this.getActiveBills();
    const occurrences = this.getBillsForMonth(allBills, month);
    const payments = await this.getPaymentsForMonth(month);
    const paidBillIds = new Set(payments.filter(p => p.status === 'paid').map(p => p.billId));
    return occurrences.filter(o => !paidBillIds.has(o.bill.id)).length;
  }
}
