// ─── Date & Time Utilities ──────────────────────────────────────
// All dates stored as ISO 8601 strings in SQLite (TEXT columns).
// Always store in UTC, display in local time.

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/** "05 de abril de 2026" */
export const formatDate = (iso: string): string =>
  format(new Date(iso), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

/** "14:30" */
export const formatTime = (iso: string): string =>
  format(new Date(iso), 'HH:mm', { locale: ptBR });

/** "05/04/2026" */
export const formatShortDate = (iso: string): string =>
  format(new Date(iso), 'dd/MM/yyyy', { locale: ptBR });

/** "abril de 2026" */
export const formatMonth = (month: string): string => {
  const [year, m] = month.split('-');
  const date = new Date(Number(year), Number(m) - 1);
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

/** Returns "2026-04" for the current month */
export const currentMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

/** Returns ISO 8601 UTC string for NOW */
export const nowISO = (): string => new Date().toISOString();
