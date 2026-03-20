// Feature-local helpers — not shared utilities.

import type { Recurring } from '../../types';

// ─── calculateRecurringSummary ────────────────────────────────────────────────

export interface RecurringSummary {
  totalExpected: number;
  totalPaid: number;
  leftToPay: number;
  progressPercent: number;
}

export function calculateRecurringSummary(recurrings: Recurring[]): RecurringSummary {
  const totalExpected = recurrings.reduce((sum, r) => sum + r.amount, 0);
  const totalPaid = recurrings.filter(r => r.isPaid).reduce((sum, r) => sum + r.amount, 0);
  const leftToPay = totalExpected - totalPaid;
  const progressPercent = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;
  return { totalExpected, totalPaid, leftToPay, progressPercent };
}

// ─── formatOrdinalDay ─────────────────────────────────────────────────────────

export function formatOrdinalDay(day: number): string {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) return `${day}th`;
  const suffixes: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd' };
  return `${day}${suffixes[day % 10] ?? 'th'}`;
}

// ─── formatCurrencySummary ────────────────────────────────────────────────────

// Summary card: rounds to nearest whole dollar, adds $ and commas.
export function formatCurrencySummary(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

// ─── formatCurrencyCard ───────────────────────────────────────────────────────

// Grid cards: always shows 2 decimal places.
export function formatCurrencyCard(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ─── updatePaidStatus ─────────────────────────────────────────────────────────

// Pure function — returns a new array, does not mutate input.
// Uses today.getDate() (local time, NOT toISOString()) to avoid UTC timezone bugs.
export function updatePaidStatus(recurrings: Omit<Recurring, 'isPaid'>[], today: Date): Recurring[] {
  const currentDay = today.getDate();
  return recurrings.map(r => ({
    ...r,
    isPaid: r.expectedDay <= currentDay,
  }));
}
