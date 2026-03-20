import { buildFlatList, filterTransactions, formatSectionLabel, FALLBACK_OTHER_CATEGORY } from '../utils';
import type { Transaction, Category } from '../../../types';
import { CATEGORIES } from '../../../db/seed/categories';

const base: Omit<Transaction, 'type' | 'isExcluded' | 'categoryId'> = {
  id: 't1', accountId: 'acc', name: 'Starbucks', amount: 6.50, date: '2026-05-05',
};

const regular = (overrides: Partial<Transaction> = {}): Transaction => ({
  ...base, type: 'regular', isExcluded: false, categoryId: 'cat_food', ...overrides,
});

describe('filterTransactions', () => {
  it('excludes income transactions', () => {
    const result = filterTransactions(
      [regular(), regular({ id: 't2', type: 'income' })],
      '', new Set()
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t1');
  });

  it('excludes internal_transfer transactions', () => {
    const result = filterTransactions(
      [regular(), regular({ id: 't2', type: 'internal_transfer' })],
      '', new Set()
    );
    expect(result).toHaveLength(1);
  });

  it('excludes isExcluded transactions', () => {
    const result = filterTransactions(
      [regular(), regular({ id: 't2', isExcluded: true })],
      '', new Set()
    );
    expect(result).toHaveLength(1);
  });

  it('filters by search query (case-insensitive)', () => {
    const result = filterTransactions(
      [regular({ name: 'Starbucks' }), regular({ id: 't2', name: 'Amazon' })],
      'star', new Set()
    );
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Starbucks');
  });

  it('shows all when query is empty string', () => {
    const result = filterTransactions(
      [regular(), regular({ id: 't2', name: 'Amazon' })],
      '', new Set()
    );
    expect(result).toHaveLength(2);
  });

  it('filters by selected categories (union — any match)', () => {
    const result = filterTransactions(
      [
        regular({ id: 't1', categoryId: 'cat_food' }),
        regular({ id: 't2', categoryId: 'cat_transport' }),
        regular({ id: 't3', categoryId: 'cat_shopping' }),
      ],
      '', new Set(['cat_food', 'cat_transport'])
    );
    expect(result.map(t => t.id).sort()).toEqual(['t1', 't2']);
  });

  it('shows all when selectedCategories is empty', () => {
    const result = filterTransactions(
      [regular({ id: 't1' }), regular({ id: 't2' })],
      '', new Set()
    );
    expect(result).toHaveLength(2);
  });

  it('treats null categoryId as cat_other for category filter', () => {
    const result = filterTransactions(
      [regular({ id: 't1', categoryId: null }), regular({ id: 't2', categoryId: 'cat_food' })],
      '', new Set(['cat_other'])
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t1');
  });

  it('applies both search query and category filter together (compose correctly)', () => {
    const result = filterTransactions(
      [
        regular({ id: 't1', name: 'Starbucks', categoryId: 'cat_food' }),
        regular({ id: 't2', name: 'Amazon', categoryId: 'cat_food' }),
        regular({ id: 't3', name: 'Starbucks', categoryId: 'cat_transport' }),
      ],
      'star', new Set(['cat_food'])
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t1');
  });
});

describe('formatSectionLabel', () => {
  it('formats "2026-01-06" as "TUE, JAN 6"', () => {
    expect(formatSectionLabel('2026-01-06')).toBe('TUE, JAN 6');
  });

  it('uses local date parts (no UTC shift on day boundaries)', () => {
    const label = formatSectionLabel('2026-01-01');
    expect(label).toMatch(/JAN 1$/);
  });
});

describe('buildFlatList', () => {
  const CAT_MAP = new Map(CATEGORIES.map(c => [c.id, c]));

  const tx = (overrides: Partial<Transaction>): Transaction => ({
    id: 'tx1', accountId: 'acc', name: 'Test', amount: 10,
    date: '2026-05-05', type: 'regular', categoryId: 'cat_food', isExcluded: false,
    ...overrides,
  });

  it('returns empty array for empty input', () => {
    expect(buildFlatList([], CAT_MAP)).toEqual([]);
  });

  it('groups by date descending', () => {
    const txs = [
      tx({ id: 'a', date: '2026-05-03' }),
      tx({ id: 'b', date: '2026-05-05' }),
      tx({ id: 'c', date: '2026-05-05' }),
    ];
    const result = buildFlatList(txs, CAT_MAP);
    const headers = result.filter(i => i.type === 'header');
    expect(headers[0]).toMatchObject({ type: 'header', date: '2026-05-05' });
    expect(headers[1]).toMatchObject({ type: 'header', date: '2026-05-03' });
  });

  it('inserts exactly one header per date group', () => {
    const txs = [
      tx({ id: 'a', date: '2026-05-05' }),
      tx({ id: 'b', date: '2026-05-05' }),
      tx({ id: 'c', date: '2026-05-04' }),
    ];
    const result = buildFlatList(txs, CAT_MAP);
    expect(result.filter(i => i.type === 'header')).toHaveLength(2);
  });

  it('resolves null categoryId to FALLBACK_OTHER_CATEGORY', () => {
    const txs = [tx({ id: 'a', categoryId: null })];
    const result = buildFlatList(txs, CAT_MAP);
    const row = result.find(i => i.type === 'transaction');
    expect(row).toBeDefined();
    if (row?.type === 'transaction') {
      expect(row.categoryName).toBe(FALLBACK_OTHER_CATEGORY.name);
      expect(row.categoryEmoji).toBe(FALLBACK_OTHER_CATEGORY.emoji);
      expect(row.categoryColor).toBe(FALLBACK_OTHER_CATEGORY.color);
    }
  });

  it('resolves unknown categoryId string to FALLBACK_OTHER_CATEGORY', () => {
    const txs = [tx({ id: 'a', categoryId: 'cat_unknown' })];
    const result = buildFlatList(txs, CAT_MAP);
    const row = result.find(i => i.type === 'transaction');
    expect(row).toBeDefined();
    if (row?.type === 'transaction') {
      expect(row.categoryName).toBe(FALLBACK_OTHER_CATEGORY.name);
      expect(row.categoryEmoji).toBe(FALLBACK_OTHER_CATEGORY.emoji);
      expect(row.categoryColor).toBe(FALLBACK_OTHER_CATEGORY.color);
    }
  });
});
