import type { Account, BalanceSnapshot } from '../../types';

// ─── Mock accounts ────────────────────────────────────────────────────────────

export const ACCOUNTS: Account[] = [
  { id: 'a1', name: 'Everyday Checking',  institution: 'Chase',    type: 'depository',  mask: '1234', balance: 5420.00,  creditLimit: null,  color: '#1266D9' },
  { id: 'a2', name: 'High Yield Savings', institution: 'Marcus',   type: 'depository',  mask: '5678', balance: 12850.00, creditLimit: null,  color: '#E67E22' },
  { id: 'a3', name: 'Platinum Card',      institution: 'Chase',    type: 'credit_card', mask: '4532', balance: 1240.00,  creditLimit: 8000,  color: '#1266D9' },
  { id: 'a4', name: 'Cash Rewards',       institution: 'Citi',     type: 'credit_card', mask: '9876', balance: 430.00,   creditLimit: 5000,  color: '#C0392B' },
  { id: 'a5', name: 'Roth IRA',           institution: 'Fidelity', type: 'investment',  mask: '3344', balance: 34200.00, creditLimit: null,  color: '#27AE60' },
  { id: 'a6', name: 'Brokerage',          institution: 'Robinhood',type: 'investment',  mask: '7788', balance: 8750.00,  creditLimit: null,  color: '#8E44AD' },
  { id: 'a7', name: 'Student Loan',       institution: 'SoFi',     type: 'loan',        mask: '2211', balance: 18400.00, creditLimit: null,  color: '#7F8C8D' },
];

// ─── Balance history generator ────────────────────────────────────────────────

export function generateBalanceHistory(
  accounts: Account[],
  days: number = 180,
): BalanceSnapshot[] {
  const snapshots: BalanceSnapshot[] = [];
  const today = new Date();

  // Each account starts at 85–95% of current balance 'days' ago (loans start higher)
  const bases: Record<string, number> = {};
  for (const account of accounts) {
    const isLoan = account.type === 'loan';
    bases[account.id] = account.balance * (isLoan
      ? 1.05 + Math.random() * 0.10
      : 0.85 + Math.random() * 0.10);
  }

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const balances: Record<string, number> = {};

    for (const account of accounts) {
      const progress = (days - i) / days; // 0 → 1 over time
      const target = account.balance;
      const base = bases[account.id];
      let value = base + (target - base) * progress;

      switch (account.type) {
        case 'depository':
          value += (Math.random() - 0.5) * account.balance * 0.05;
          break;
        case 'credit_card': {
          const dayOfMonth = date.getDate();
          value += Math.sin((dayOfMonth / 30) * Math.PI) * account.balance * 0.3
            + (Math.random() - 0.5) * 50;
          break;
        }
        case 'investment':
          // Slight upward bias (−0.48 not −0.5) simulates long-term equity growth
          value += (Math.random() - 0.48) * account.balance * 0.015;
          break;
        case 'loan':
          value = base - (base - target) * progress;
          break;
        default:
          // 'other' accounts: no additional noise beyond linear interpolation
          break;
      }

      balances[account.id] = Math.round(value * 100) / 100;
    }

    snapshots.push({
      date: [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-'),
      balancesByAccountId: balances,
    });
  }

  // Clamp last snapshot to exact current balances
  const last = snapshots[snapshots.length - 1];
  for (const account of accounts) {
    last.balancesByAccountId[account.id] = account.balance;
  }

  return snapshots;
}

// Module-level constant — computed once, never in render
export const BALANCE_HISTORY: BalanceSnapshot[] = generateBalanceHistory(ACCOUNTS, 180);
