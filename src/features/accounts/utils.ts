import type { ColorScheme } from '../../theme/colors';
import type { Account, AccountType, BalanceSnapshot } from '../../types';

// ─── Net Worth ────────────────────────────────────────────────────────────────

export function calculateNetWorth(snapshot: BalanceSnapshot, accounts: Account[]): number {
  let assets = 0;
  let debt = 0;
  for (const account of accounts) {
    const balance = snapshot.balancesByAccountId[account.id] ?? 0;
    if (account.type === 'credit_card' || account.type === 'loan') {
      debt += balance;
    } else {
      assets += balance;
    }
  }
  return Math.round((assets - debt) * 100) / 100;
}

// ─── Currency formatting ──────────────────────────────────────────────────────

export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `−$${formatted}` : `$${formatted}`;
}

export function formatChangeAmount(amount: number): string {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount >= 0 ? `+$${abs}` : `−$${abs}`;
}

export function formatChangePercent(percent: number): string {
  const abs = Math.abs(percent).toFixed(2);
  return percent >= 0 ? `▲ ${abs}%` : `▼ ${abs}%`;
}

// ─── Utilization ──────────────────────────────────────────────────────────────

export function getUtilizationColor(utilization: number, colors: ColorScheme): string {
  if (utilization <= 33) return colors.positiveColor;
  if (utilization <= 62) return colors.cautionColor;
  if (utilization <= 90) return colors.warningColor;
  return colors.negativeColor;
}

// ─── Section helpers ──────────────────────────────────────────────────────────

const SECTION_LABELS: Record<AccountType, string> = {
  credit_card: 'CREDIT CARDS',
  depository:  'DEPOSITORY',
  investment:  'INVESTMENTS',
  loan:        'LOANS',
  other:       'OTHER',
};

export function getSectionLabel(type: AccountType): string {
  return SECTION_LABELS[type];
}

export function isDebtType(type: AccountType): boolean {
  return type === 'credit_card' || type === 'loan';
}
