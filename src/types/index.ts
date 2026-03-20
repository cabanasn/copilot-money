export interface Tab {
  id: string;
  label: string;
}

export const TABS: Tab[] = [
  { id: 'accounts', label: 'Accounts' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'investments', label: 'Investments' },
  { id: 'categories', label: 'Categories' },
  { id: 'recurrings', label: 'Recurrings' },
];

export type { AccountType, Account, BalanceSnapshot } from './accounts';
export type { Category, Transaction, CategorySpend, DonutDataItem } from './categories';
export type { HoldingType, PricePoint, Holding, HoldingDisplay } from './investments';
export type { RecurringFrequency, Recurring } from './recurrings';
