import type { Category, CategorySpend, Transaction } from '../../types';

export function calculateCategorySpending(
  transactions: Transaction[],
  categories: Category[],
  month: string, // "YYYY-MM"
): CategorySpend[] {
  // Filter to qualifying transactions for the month
  const filtered = transactions.filter(
    t => t.type === 'regular' && !t.isExcluded && t.date.startsWith(month),
  );

  // Group by categoryId; null → cat_other
  const spendMap = new Map<string, { total: number; count: number }>();
  for (const t of filtered) {
    const catId = t.categoryId ?? 'cat_other';
    const existing = spendMap.get(catId) ?? { total: 0, count: 0 };
    existing.total += t.amount;
    existing.count += 1;
    spendMap.set(catId, existing);
  }

  // Compute grand total from all positive category nets
  const grandTotal = Array.from(spendMap.values()).reduce(
    (sum, s) => sum + Math.max(s.total, 0),
    0,
  );

  // Build sorted result — skip categories with net total <= 0
  const result: CategorySpend[] = [];
  for (const category of categories) {
    const spend = spendMap.get(category.id);
    if (!spend || spend.total <= 0) continue;
    result.push({
      category,
      totalSpent: spend.total,
      transactionCount: spend.count,
      percentage: grandTotal > 0 ? (spend.total / grandTotal) * 100 : 0,
    });
  }

  return result.sort((a, b) => b.totalSpent - a.totalSpent);
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatCurrency(value: number): string {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercentage(value: number): string {
  return value.toFixed(1) + '%';
}

export function getMonthLabel(month: string): string {
  const [year, monthIndex] = month.split('-').map(Number);
  return `${MONTH_NAMES[monthIndex - 1]} ${year}`;
}

// Uses local date parts — NOT toISOString() which returns UTC and can shift the month
export function currentMonthString(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${mm}`;
}

export function pluralizeTransactions(count: number): string {
  return count === 1 ? '1 transaction' : `${count} transactions`;
}
