import {
  calculateCategorySpending,
  formatCurrency,
  formatPercentage,
  getMonthLabel,
  currentMonthString,
  pluralizeTransactions,
} from '../utils';
import type { Category, Transaction } from '../../../types';

const CATS: Category[] = [
  { id: 'cat_food',     name: 'Food',     emoji: '🍔', color: '#FF6B6B' },
  { id: 'cat_housing',  name: 'Housing',  emoji: '🏠', color: '#96CEB4' },
  { id: 'cat_other',    name: 'Other',    emoji: '📦', color: '#AEB6BF' },
];

const TX: Transaction[] = [
  { id: 't1', accountId: 'a1', name: 'Rent',    amount: 1500, date: '2026-03-01', type: 'regular',           categoryId: 'cat_housing', isExcluded: false },
  { id: 't2', accountId: 'a1', name: 'Burger',   amount: 20,   date: '2026-03-05', type: 'regular',           categoryId: 'cat_food',    isExcluded: false },
  { id: 't3', accountId: 'a1', name: 'Salary',   amount: 4000, date: '2026-03-15', type: 'income',            categoryId: null,          isExcluded: false },
  { id: 't4', accountId: 'a1', name: 'Transfer', amount: 500,  date: '2026-03-10', type: 'internal_transfer', categoryId: null,          isExcluded: false },
  { id: 't5', accountId: 'a1', name: 'Excluded', amount: 100,  date: '2026-03-12', type: 'regular',           categoryId: 'cat_food',    isExcluded: true },
  { id: 't6', accountId: 'a1', name: 'OldTx',    amount: 200,  date: '2026-02-20', type: 'regular',           categoryId: 'cat_food',    isExcluded: false },
  { id: 't7', accountId: 'a1', name: 'Refund',   amount: -10,  date: '2026-03-08', type: 'regular',           categoryId: 'cat_food',    isExcluded: false },
  { id: 't8', accountId: 'a1', name: 'NullCat',  amount: 50,   date: '2026-03-09', type: 'regular',           categoryId: null,          isExcluded: false },
];

describe('calculateCategorySpending', () => {
  it('filters only regular, non-excluded, in-month transactions', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    // Income (t3, $4000) and internal_transfer (t4, $500) must not inflate any category total
    const grandTotal = result.reduce((sum, s) => sum + s.totalSpent, 0);
    expect(grandTotal).toBeCloseTo(1500 + 10 + 50); // housing(1500) + food(20-10=10) + other_null(50)
    // t5 excluded — food total should be 20 + (-10) = 10, not 110
    const food = result.find(s => s.category.id === 'cat_food');
    expect(food?.totalSpent).toBeCloseTo(10);
  });

  it('excludes transactions outside the selected month', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    const food = result.find(s => s.category.id === 'cat_food');
    // t6 is in 2026-02, must not be included
    expect(food?.totalSpent).toBeCloseTo(10); // 20 - 10 = 10, not 210
  });

  it('assigns null categoryId transactions to cat_other', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    const other = result.find(s => s.category.id === 'cat_other');
    // t8 has null categoryId and amount 50
    expect(other?.totalSpent).toBeCloseTo(50);
  });

  it('applies refunds (negative amounts) reducing category total', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    const food = result.find(s => s.category.id === 'cat_food');
    expect(food?.totalSpent).toBeCloseTo(10); // 20 + (-10)
  });

  it('skips categories with net total <= 0', () => {
    const refundOnly: Transaction[] = [
      { id: 'r1', accountId: 'a1', name: 'FullRefund', amount: -50, date: '2026-03-01', type: 'regular', categoryId: 'cat_housing', isExcluded: false },
    ];
    const result = calculateCategorySpending(refundOnly, CATS, '2026-03');
    expect(result.find(s => s.category.id === 'cat_housing')).toBeUndefined();
  });

  it('sorts result descending by totalSpent', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].totalSpent).toBeGreaterThanOrEqual(result[i].totalSpent);
    }
  });

  it('computes percentages that sum to 100 (within floating point)', () => {
    const result = calculateCategorySpending(TX, CATS, '2026-03');
    const sum = result.reduce((acc, s) => acc + s.percentage, 0);
    expect(sum).toBeCloseTo(100);
  });

  it('returns empty array when no qualifying transactions', () => {
    const result = calculateCategorySpending([], CATS, '2026-03');
    expect(result).toEqual([]);
  });

  it('returns empty array when all transactions are excluded', () => {
    const allExcluded: Transaction[] = [
      { id: 'x1', accountId: 'a1', name: 'Ex', amount: 100, date: '2026-03-01',
        type: 'regular', categoryId: 'cat_food', isExcluded: true },
    ];
    expect(calculateCategorySpending(allExcluded, CATS, '2026-03')).toEqual([]);
  });

  it('returns empty array when all transactions are income', () => {
    const allIncome: Transaction[] = [
      { id: 'i1', accountId: 'a1', name: 'Salary', amount: 5000, date: '2026-03-15',
        type: 'income', categoryId: null, isExcluded: false },
    ];
    expect(calculateCategorySpending(allIncome, CATS, '2026-03')).toEqual([]);
  });

  it('returns 100% for a single qualifying category', () => {
    const singleTx: Transaction[] = [
      { id: 's1', accountId: 'a1', name: 'Groceries', amount: 200, date: '2026-03-10',
        type: 'regular', categoryId: 'cat_food', isExcluded: false },
    ];
    const result = calculateCategorySpending(singleTx, CATS, '2026-03');
    expect(result).toHaveLength(1);
    expect(result[0].percentage).toBeCloseTo(100);
  });
});

describe('formatCurrency', () => {
  it('formats whole dollars', () => expect(formatCurrency(1650)).toBe('$1,650.00'));
  it('formats cents', () => expect(formatCurrency(9.5)).toBe('$9.50'));
  it('formats zero', () => expect(formatCurrency(0)).toBe('$0.00'));
  it('formats large amounts with commas', () => expect(formatCurrency(12345.67)).toBe('$12,345.67'));
});

describe('formatPercentage', () => {
  it('formats with one decimal', () => expect(formatPercentage(51.9)).toBe('51.9%'));
  it('formats zero', () => expect(formatPercentage(0)).toBe('0.0%'));
  it('formats 100', () => expect(formatPercentage(100)).toBe('100.0%'));
});

describe('getMonthLabel', () => {
  it('returns full month and year', () => expect(getMonthLabel('2026-03')).toBe('March 2026'));
  it('handles January', () => expect(getMonthLabel('2025-01')).toBe('January 2025'));
  it('handles December', () => expect(getMonthLabel('2025-12')).toBe('December 2025'));
});

describe('currentMonthString', () => {
  it('returns YYYY-MM format matching current month', () => {
    const result = currentMonthString();
    expect(result).toMatch(/^\d{4}-\d{2}$/);
    const now = new Date();
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    expect(result).toBe(expected);
  });
});

describe('pluralizeTransactions', () => {
  it('uses singular for 1', () => expect(pluralizeTransactions(1)).toBe('1 transaction'));
  it('uses plural for 0', () => expect(pluralizeTransactions(0)).toBe('0 transactions'));
  it('uses plural for > 1', () => expect(pluralizeTransactions(14)).toBe('14 transactions'));
});
