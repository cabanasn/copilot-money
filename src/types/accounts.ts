export type AccountType = 'credit_card' | 'depository' | 'investment' | 'loan' | 'other';

export interface Account {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  mask: string;               // Last 4 digits e.g. "4532"
  balance: number;            // Current balance (positive = asset)
  creditLimit: number | null; // credit_card only
  color: string;              // Hex color for institution badge
}

export interface BalanceSnapshot {
  date: string;               // ISO "2026-03-18"
  balancesByAccountId: Record<string, number>;
}
