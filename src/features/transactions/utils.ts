import type { Category, Transaction } from '../../types';

export type ListItem =
  | { type: 'header'; date: string; label: string }
  | { type: 'transaction'; name: string; amount: number; categoryName: string; categoryEmoji: string; categoryColor: string };

export const FALLBACK_OTHER_CATEGORY: Category = {
  id: 'cat_other',
  name: 'Other',
  emoji: '📦',
  color: '#AEB6BF',
};

export function filterTransactions(
  txs: Transaction[],
  query: string,
  selectedCats: Set<string>,
): Transaction[] {
  return txs.filter(t => {
    if (t.type !== 'regular' || t.isExcluded) return false;
    if (query && !t.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (selectedCats.size > 0 && !selectedCats.has(t.categoryId ?? 'cat_other')) return false;
    return true;
  });
}

export function formatSectionLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const dow = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const mon = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  return `${dow}, ${mon} ${day}`;
}

export function buildFlatList(
  txs: Transaction[],
  catMap: Map<string, Category>,
): ListItem[] {
  const sorted = [...txs].sort((a, b) => b.date.localeCompare(a.date));
  const result: ListItem[] = [];
  let lastDate = '';
  for (const transaction of sorted) {
    if (transaction.date !== lastDate) {
      lastDate = transaction.date;
      result.push({ type: 'header', date: transaction.date, label: formatSectionLabel(transaction.date) });
    }
    const category = catMap.get(transaction.categoryId ?? 'cat_other') ?? FALLBACK_OTHER_CATEGORY;
    result.push({
      type: 'transaction',
      name: transaction.name,
      amount: transaction.amount,
      categoryName: category.name,
      categoryEmoji: category.emoji,
      categoryColor: category.color,
    });
  }
  return result;
}
