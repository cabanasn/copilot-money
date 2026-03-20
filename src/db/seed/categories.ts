import type { Category, Transaction } from '../../types';

// ─── Seed categories ──────────────────────────────────────────────────────────

export const CATEGORIES: Category[] = [
  { id: 'cat_food',          name: 'Food & Drink',      emoji: '🍔', color: '#FF6B6B' },
  { id: 'cat_transport',     name: 'Transportation',    emoji: '🚗', color: '#4ECDC4' },
  { id: 'cat_shopping',      name: 'Shopping',          emoji: '🛍️', color: '#45B7D1' },
  { id: 'cat_housing',       name: 'Housing',           emoji: '🏠', color: '#96CEB4' },
  { id: 'cat_entertainment', name: 'Entertainment',     emoji: '🎬', color: '#FFEAA7' },
  { id: 'cat_health',        name: 'Health & Fitness',  emoji: '💪', color: '#DDA0DD' },
  { id: 'cat_subscriptions', name: 'Subscriptions',     emoji: '📱', color: '#98D8C8' },
  { id: 'cat_utilities',     name: 'Utilities',         emoji: '⚡', color: '#F7DC6F' },
  { id: 'cat_groceries',     name: 'Groceries',         emoji: '🛒', color: '#82E0AA' },
  { id: 'cat_other',         name: 'Other',             emoji: '📦', color: '#AEB6BF' },
];

// ─── Mock transaction generator ───────────────────────────────────────────────

// Stub account IDs — used only for assigning transactions
const MOCK_ACCOUNT_IDS = ['acc_checking', 'acc_credit'];

const SPENDING_PROFILES: Record<string, { min: number; max: number; freqMin: number; freqMax: number }> = {
  cat_housing:       { min: 1500, max: 1800, freqMin: 1, freqMax: 2 },
  cat_groceries:     { min: 400,  max: 600,  freqMin: 8, freqMax: 12 },
  cat_food:          { min: 200,  max: 400,  freqMin: 10, freqMax: 20 },
  cat_transport:     { min: 150,  max: 300,  freqMin: 5, freqMax: 15 },
  cat_shopping:      { min: 100,  max: 400,  freqMin: 3, freqMax: 8 },
  cat_subscriptions: { min: 80,   max: 120,  freqMin: 4, freqMax: 6 },
  cat_utilities:     { min: 150,  max: 250,  freqMin: 2, freqMax: 4 },
  cat_entertainment: { min: 50,   max: 200,  freqMin: 2, freqMax: 6 },
  cat_health:        { min: 50,   max: 150,  freqMin: 1, freqMax: 4 },
  cat_other:         { min: 50,   max: 200,  freqMin: 2, freqMax: 5 },
};

const MERCHANTS: Record<string, string[]> = {
  cat_housing:       ['Rent Payment', 'Home Insurance', 'HOA Fee'],
  cat_groceries:     ['Whole Foods', "Trader Joe's", 'Costco', 'Walmart', 'Safeway'],
  cat_food:          ['Uber Eats', 'Starbucks', 'Chipotle', "McDonald's", 'DoorDash', 'Local Cafe'],
  cat_transport:     ['Shell Gas', 'Uber', 'Lyft', 'Parking Meter', 'EV Charging'],
  cat_shopping:      ['Amazon', 'Target', 'Nike', 'Best Buy', 'Zara'],
  cat_subscriptions: ['Netflix', 'Spotify', 'iCloud', 'Gym Membership', 'NYT Digital'],
  cat_utilities:     ['Electric Bill', 'Water Bill', 'Internet', 'Phone Bill'],
  cat_entertainment: ['AMC Theaters', 'Steam', 'Ticketmaster', 'Kindle Books'],
  cat_health:        ['CVS Pharmacy', 'Dr. Smith', 'GNC', 'Yoga Studio'],
  cat_other:         ['ATM Withdrawal', 'Wire Fee', 'Misc Purchase', 'Cash App'],
};

function generateMockTransactions(
  categories: Category[],
  months: number = 6,
): Transaction[] {
  const transactions: Transaction[] = [];
  const today = new Date();
  let txIndex = 0;

  // months-1 down to 0 (0 = current month, always included)
  for (let m = months - 1; m >= 0; m--) {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - m, 1);
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    const maxDay = m === 0 ? today.getDate() : daysInMonth;

    for (const category of categories) {
      const profile = SPENDING_PROFILES[category.id];
      if (!profile) continue;

      const monthlyTotal = profile.min + Math.random() * (profile.max - profile.min);
      const txCount = profile.freqMin + Math.floor(Math.random() * (profile.freqMax - profile.freqMin + 1));
      const catMerchants = MERCHANTS[category.id] ?? ['Unknown'];

      let remaining = monthlyTotal;
      for (let t = 0; t < txCount; t++) {
        const isLast = t === txCount - 1;
        const rawAmount = Math.round((remaining / (txCount - t)) * (0.5 + Math.random()) * 100) / 100;
        const amount = isLast
          ? Math.round(remaining * 100) / 100
          : Math.min(rawAmount, Math.round(remaining * 100) / 100);
        remaining -= amount;

        const day = 1 + Math.floor(Math.random() * maxDay);
        const txDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
        const dateStr = [
          txDate.getFullYear(),
          String(txDate.getMonth() + 1).padStart(2, '0'),
          String(txDate.getDate()).padStart(2, '0'),
        ].join('-');

        transactions.push({
          id: `tx_${txIndex++}`,
          accountId: MOCK_ACCOUNT_IDS[Math.floor(Math.random() * MOCK_ACCOUNT_IDS.length)],
          name: catMerchants[Math.floor(Math.random() * catMerchants.length)],
          amount: Math.abs(amount),
          date: dateStr,
          type: 'regular',
          categoryId: category.id,
          isExcluded: false,
        });
      }
    }

    // 1 income transaction per month — excluded from spending calculations
    const salaryDay = Math.min(15, maxDay);
    const salaryDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), salaryDay);
    const salaryDateStr = [
      salaryDate.getFullYear(),
      String(salaryDate.getMonth() + 1).padStart(2, '0'),
      String(salaryDate.getDate()).padStart(2, '0'),
    ].join('-');

    transactions.push({
      id: `tx_income_${txIndex++}`,
      accountId: MOCK_ACCOUNT_IDS[0],
      name: 'Salary Deposit',
      amount: -(3800 + Math.random() * 400), // negative = money in (income credit)
      date: salaryDateStr,
      type: 'income',
      categoryId: null,
      isExcluded: false,
    });
  }

  return transactions;
}

// Module-level constant — computed once, never in render
export const TRANSACTIONS: Transaction[] = generateMockTransactions(CATEGORIES, 6);
