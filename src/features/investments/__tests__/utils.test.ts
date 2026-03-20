import {
  formatPrice,
  formatDayChangeAbs,
  formatDayChangePct,
  formatQuantity,
  formatAllocation,
  holdingTypeLabel,
  sortHoldings,
  filterByTimeframe,
} from '../utils';
import type { HoldingDisplay } from '../../../types';

// ─── formatPrice ──────────────────────────────────────────────────────────────

describe('formatPrice', () => {
  it('formats a whole dollar amount', () => {
    expect(formatPrice(120)).toBe('$120.00');
  });

  it('formats with commas for thousands', () => {
    expect(formatPrice(18000)).toBe('$18,000.00');
  });

  it('formats decimal amounts', () => {
    expect(formatPrice(197.5)).toBe('$197.50');
  });

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });
});

// ─── formatDayChangeAbs ───────────────────────────────────────────────────────

describe('formatDayChangeAbs', () => {
  it('formats positive change with + prefix', () => {
    expect(formatDayChangeAbs(1.5)).toBe('+$1.50');
  });

  it('formats negative change with - prefix', () => {
    expect(formatDayChangeAbs(-350)).toBe('-$350.00');
  });

  it('formats zero as positive', () => {
    expect(formatDayChangeAbs(0)).toBe('+$0.00');
  });
});

// ─── formatDayChangePct ───────────────────────────────────────────────────────

describe('formatDayChangePct', () => {
  it('formats positive percent with + prefix', () => {
    expect(formatDayChangePct(1.27)).toBe('+1.27%');
  });

  it('formats negative percent without extra -', () => {
    expect(formatDayChangePct(-1.9)).toBe('-1.90%');
  });

  it('formats zero as +0.00%', () => {
    expect(formatDayChangePct(0)).toBe('+0.00%');
  });
});

// ─── formatQuantity ───────────────────────────────────────────────────────────

describe('formatQuantity', () => {
  it('trims trailing zeros and appends "shares"', () => {
    expect(formatQuantity(0.65)).toBe('0.65 shares');
  });

  it('trims to minimal decimals', () => {
    expect(formatQuantity(1.1)).toBe('1.1 shares');
  });

  it('shows up to 6 decimal places', () => {
    expect(formatQuantity(0.000435)).toBe('0.000435 shares');
  });

  it('uses singular "share" for exactly 1', () => {
    expect(formatQuantity(1.0)).toBe('1 share');
  });

  it('uses plural "shares" for 1.1', () => {
    expect(formatQuantity(1.1)).toBe('1.1 shares');
  });

  it('uses plural "shares" for 0.25', () => {
    expect(formatQuantity(0.25)).toBe('0.25 shares');
  });
});

// ─── formatAllocation ────────────────────────────────────────────────────────

describe('formatAllocation', () => {
  it('formats with 2 decimals and % suffix', () => {
    expect(formatAllocation(4.12)).toBe('4.12%');
  });

  it('formats zero', () => {
    expect(formatAllocation(0)).toBe('0.00%');
  });
});

// ─── holdingTypeLabel ────────────────────────────────────────────────────────

describe('holdingTypeLabel', () => {
  it.each([
    ['equity', 'Equity'],
    ['etf', 'ETF'],
    ['crypto', 'Crypto'],
    ['mutual_fund', 'Mutual Fund'],
    ['fixed_income', 'Fixed Income'],
  ] as const)('maps %s to "%s"', (type, label) => {
    expect(holdingTypeLabel(type)).toBe(label);
  });
});

// ─── sortHoldings ────────────────────────────────────────────────────────────

const A = { id: 'a', lastPrice: 100, equity: 50,  dayChangePercent: 1.0,  name: 'Alpha' } as HoldingDisplay;
const B = { id: 'b', lastPrice: 200, equity: 200, dayChangePercent: -2.0, name: 'Beta'  } as HoldingDisplay;
const C = { id: 'c', lastPrice: 50,  equity: 100, dayChangePercent: 3.0,  name: 'Gamma' } as HoldingDisplay;
const TEST_HOLDINGS = [A, B, C];

describe('sortHoldings', () => {
  it('sorts by lastPrice desc (default)', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'lastPrice', 'desc');
    expect(result.map(h => h.id)).toEqual(['b', 'a', 'c']);
  });

  it('sorts by lastPrice asc', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'lastPrice', 'asc');
    expect(result.map(h => h.id)).toEqual(['c', 'a', 'b']);
  });

  it('sorts by equity desc', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'equity', 'desc');
    expect(result.map(h => h.id)).toEqual(['b', 'c', 'a']);
  });

  it('sorts by dayChangePct desc (best performers first)', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'dayChangePct', 'desc');
    expect(result.map(h => h.id)).toEqual(['c', 'a', 'b']);
  });

  it('sorts by name asc', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'name', 'asc');
    expect(result.map(h => h.id)).toEqual(['a', 'b', 'c']);
  });

  it('sorts by name desc', () => {
    const result = sortHoldings(TEST_HOLDINGS, 'name', 'desc');
    expect(result.map(h => h.id)).toEqual(['c', 'b', 'a']);
  });

  it('does not mutate the original array', () => {
    const original = [...TEST_HOLDINGS];
    sortHoldings(TEST_HOLDINGS, 'lastPrice', 'desc');
    expect(TEST_HOLDINGS).toEqual(original);
  });
});

// ─── filterByTimeframe ────────────────────────────────────────────────────────

const PRICE_HISTORY = Array.from({ length: 180 }, (_, i) => ({
  date: `2025-01-${String(i + 1).padStart(2, '0')}`,
  close: 100 + i,
}));

describe('filterByTimeframe', () => {
  it('returns last 7 points for 1W', () => {
    expect(filterByTimeframe(PRICE_HISTORY, '1W')).toHaveLength(7);
  });

  it('returns last 30 points for 1M', () => {
    expect(filterByTimeframe(PRICE_HISTORY, '1M')).toHaveLength(30);
  });

  it('returns last 90 points for 3M', () => {
    expect(filterByTimeframe(PRICE_HISTORY, '3M')).toHaveLength(90);
  });

  it('returns last 180 points for 6M', () => {
    expect(filterByTimeframe(PRICE_HISTORY, '6M')).toHaveLength(180);
  });

  it('returns all points for 1Y', () => {
    expect(filterByTimeframe(PRICE_HISTORY, '1Y')).toHaveLength(180);
  });

  it('1W returns the most recent points', () => {
    const result = filterByTimeframe(PRICE_HISTORY, '1W');
    expect(result[result.length - 1]).toEqual(PRICE_HISTORY[179]);
  });
});
