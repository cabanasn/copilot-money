import {
  calculateRecurringSummary,
  formatOrdinalDay,
  formatCurrencySummary,
  formatCurrencyCard,
} from '../utils';
import { updatePaidStatus } from '../utils';
import type { Recurring } from '../../../types';

// ─── calculateRecurringSummary ────────────────────────────────────────────────

const ALL_PAID: Recurring[] = [
  { id: '1', name: 'A', emoji: '🎵', amount: 100, frequency: 'monthly', expectedDay: 1, isPaid: true },
  { id: '2', name: 'B', emoji: '🏠', amount: 200, frequency: 'monthly', expectedDay: 5, isPaid: true },
];
const NONE_PAID: Recurring[] = [
  { id: '1', name: 'A', emoji: '🎵', amount: 100, frequency: 'monthly', expectedDay: 20, isPaid: false },
  { id: '2', name: 'B', emoji: '🏠', amount: 200, frequency: 'monthly', expectedDay: 25, isPaid: false },
];
const PARTIAL: Recurring[] = [
  { id: '1', name: 'A', emoji: '🎵', amount: 100, frequency: 'monthly', expectedDay: 1,  isPaid: true  },
  { id: '2', name: 'B', emoji: '🏠', amount: 300, frequency: 'monthly', expectedDay: 25, isPaid: false },
];

describe('calculateRecurringSummary', () => {
  it('returns correct values when all are paid', () => {
    const result = calculateRecurringSummary(ALL_PAID);
    expect(result.totalExpected).toBeCloseTo(300);
    expect(result.totalPaid).toBeCloseTo(300);
    expect(result.leftToPay).toBeCloseTo(0);
    expect(result.progressPercent).toBeCloseTo(100);
  });

  it('returns correct values when none are paid', () => {
    const result = calculateRecurringSummary(NONE_PAID);
    expect(result.totalExpected).toBeCloseTo(300);
    expect(result.totalPaid).toBeCloseTo(0);
    expect(result.leftToPay).toBeCloseTo(300);
    expect(result.progressPercent).toBeCloseTo(0);
  });

  it('returns correct values for partial payment', () => {
    const result = calculateRecurringSummary(PARTIAL);
    expect(result.totalExpected).toBeCloseTo(400);
    expect(result.totalPaid).toBeCloseTo(100);
    expect(result.leftToPay).toBeCloseTo(300);
    expect(result.progressPercent).toBeCloseTo(25);
  });

  it('returns zero progressPercent when totalExpected is 0', () => {
    const result = calculateRecurringSummary([]);
    expect(result.progressPercent).toBe(0);
    expect(result.totalExpected).toBe(0);
    expect(result.totalPaid).toBe(0);
    expect(result.leftToPay).toBe(0);
  });
});

// ─── formatOrdinalDay ─────────────────────────────────────────────────────────

describe('formatOrdinalDay', () => {
  it('handles st suffix: 1st, 21st, 31st', () => {
    expect(formatOrdinalDay(1)).toBe('1st');
    expect(formatOrdinalDay(21)).toBe('21st');
    expect(formatOrdinalDay(31)).toBe('31st');
  });

  it('handles nd suffix: 2nd, 22nd', () => {
    expect(formatOrdinalDay(2)).toBe('2nd');
    expect(formatOrdinalDay(22)).toBe('22nd');
  });

  it('handles rd suffix: 3rd, 23rd', () => {
    expect(formatOrdinalDay(3)).toBe('3rd');
    expect(formatOrdinalDay(23)).toBe('23rd');
  });

  it('handles th suffix: 4th, 5th, 15th, 28th', () => {
    expect(formatOrdinalDay(4)).toBe('4th');
    expect(formatOrdinalDay(5)).toBe('5th');
    expect(formatOrdinalDay(15)).toBe('15th');
    expect(formatOrdinalDay(28)).toBe('28th');
  });

  it('handles special cases: 11th, 12th, 13th (not 11st, 12nd, 13rd)', () => {
    expect(formatOrdinalDay(11)).toBe('11th');
    expect(formatOrdinalDay(12)).toBe('12th');
    expect(formatOrdinalDay(13)).toBe('13th');
  });
});

// ─── formatCurrencySummary ────────────────────────────────────────────────────

describe('formatCurrencySummary', () => {
  beforeAll(() => {
    const sample = (1000).toLocaleString('en-US');
    if (sample !== '1,000') {
      throw new Error(`Locale 'en-US' not available in this Node build (got "${sample}"). Tests cannot run reliably.`);
    }
  });

  it('drops decimals for whole numbers', () => {
    expect(formatCurrencySummary(2791)).toBe('$2,791');
    expect(formatCurrencySummary(0)).toBe('$0');
    expect(formatCurrencySummary(1000)).toBe('$1,000');
  });

  it('drops decimals even for decimal inputs (floor/round behavior)', () => {
    expect(formatCurrencySummary(2791.30)).toBe('$2,791');
    expect(formatCurrencySummary(25.99)).toBe('$26');
    expect(formatCurrencySummary(25.50)).toBe('$26');
    expect(formatCurrencySummary(25.49)).toBe('$25');
  });
});

// ─── formatCurrencyCard ───────────────────────────────────────────────────────

describe('formatCurrencyCard', () => {
  it('always shows 2 decimal places', () => {
    expect(formatCurrencyCard(9.99)).toBe('$9.99');
    expect(formatCurrencyCard(1984)).toBe('$1,984.00');
    expect(formatCurrencyCard(0)).toBe('$0.00');
    expect(formatCurrencyCard(385.30)).toBe('$385.30');
  });
});

// ─── updatePaidStatus ─────────────────────────────────────────────────────────

describe('updatePaidStatus', () => {
  const SEED = [
    { id: '1', name: 'A', emoji: '🎵', amount: 10, frequency: 'monthly' as const, expectedDay: 5  },
    { id: '2', name: 'B', emoji: '🏠', amount: 20, frequency: 'monthly' as const, expectedDay: 10 },
    { id: '3', name: 'C', emoji: '🚗', amount: 30, frequency: 'monthly' as const, expectedDay: 20 },
  ];

  it('marks items paid when expectedDay <= today', () => {
    const today = new Date(2026, 2, 10); // March 10
    const result = updatePaidStatus(SEED, today);
    expect(result[0].isPaid).toBe(true);  // day 5 <= 10
    expect(result[1].isPaid).toBe(true);  // day 10 <= 10
    expect(result[2].isPaid).toBe(false); // day 20 > 10
  });

  it('marks nothing paid when today is before all expectedDays', () => {
    const today = new Date(2026, 2, 1); // March 1 — all items have expectedDay >= 5, so none are paid
    const result = updatePaidStatus(SEED, today);
    // All have expectedDay >= 5, day 1 < 5
    expect(result.every(r => !r.isPaid)).toBe(true);
  });

  it('does not mutate the input array', () => {
    const today = new Date(2026, 2, 15);
    const before = JSON.stringify(SEED);
    updatePaidStatus(SEED, today);
    expect(JSON.stringify(SEED)).toBe(before);
  });
});
