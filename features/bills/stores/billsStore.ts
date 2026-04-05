// ─── Bills Store ────────────────────────────────────────────────

import { create } from 'zustand';
import type { Bill, BillPayment, CreateBillInput, BillOccurrence } from '../types/bills.types';

interface BillsState {
  bills: Bill[];
  payments: BillPayment[];
  isLoading: boolean;

  loadBills: () => Promise<void>;
  createBill: (data: CreateBillInput) => Promise<Bill | null>;
  updateBill: (id: number, data: Partial<CreateBillInput>) => Promise<void>;
  deactivateBill: (id: number) => Promise<void>;
  getBillsForMonth: (month: string) => BillOccurrence[];
  markPaid: (billId: number, month: string, amountPaid: number, notes?: string) => Promise<void>;
}

export const useBillsStore = create<BillsState>((set, get) => ({
  bills: [],
  payments: [],
  isLoading: false,

  loadBills: async () => { /* TODO */ },
  createBill: async (_data) => null,
  updateBill: async (_id, _data) => { /* TODO */ },
  deactivateBill: async (_id) => { /* TODO */ },
  getBillsForMonth: (_month) => [],
  markPaid: async (_billId, _month, _amountPaid, _notes) => { /* TODO */ },
}));
