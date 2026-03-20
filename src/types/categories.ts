export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string; // hex, used for donut slice + progress bar fill
}

export interface Transaction {
  id: string;
  accountId: string;
  name: string;           // merchant name
  amount: number;         // positive = spend; negative = refund or income credit
  date: string;           // "YYYY-MM-DD"
  type: 'regular' | 'income' | 'internal_transfer';
  categoryId: string | null;
  isExcluded: boolean;
}

export interface CategorySpend {
  category: Category;
  totalSpent: number;        // sum of qualifying transaction amounts for the month
  transactionCount: number;
  percentage: number;        // share of total spending (0–100)
}

export interface DonutDataItem {
  value: number;       // categorySpend.totalSpent
  color: string;       // category.color
  text?: string;       // omit — not shown on slice
  categoryId: string;  // carried through for onPress lookup
}
