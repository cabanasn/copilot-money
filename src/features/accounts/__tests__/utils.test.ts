import {
  calculateNetWorth,
  formatCurrency,
  formatChangePercent,
  formatChangeAmount,
  getUtilizationColor,
  getSectionLabel,
  isDebtType,
} from '../utils';
import type { Account, BalanceSnapshot } from '../../../types';
import { Colors } from '../../../theme/colors';

const mockColors = Colors.light;

const makeAccount = (overrides: Partial<Account> = {}): Account => ({
  id: 'test',
  name: 'Test',
  institution: 'Test Bank',
  type: 'depository',
  mask: '1234',
  balance: 1000,
  creditLimit: null,
  color: '#000',
  ...overrides,
});

// ─── calculateNetWorth ────────────────────────────────────────────────────────

describe('calculateNetWorth', () => {
  it('sums assets minus debt', () => {
    const accounts = [
      makeAccount({ id: 'a', type: 'depository',  balance: 5000 }),
      makeAccount({ id: 'b', type: 'credit_card', balance: 1000 }),
      makeAccount({ id: 'c', type: 'investment',  balance: 10000 }),
      makeAccount({ id: 'd', type: 'loan',        balance: 3000 }),
    ];
    const snapshot: BalanceSnapshot = {
      date: '2026-01-01',
      balancesByAccountId: { a: 5000, b: 1000, c: 10000, d: 3000 },
    };
    // assets = 5000+10000=15000, debt = 1000+3000=4000, net = 11000
    expect(calculateNetWorth(snapshot, accounts)).toBe(11000);
  });

  it('treats "other" account type as an asset', () => {
    const accounts = [makeAccount({ id: 'a', type: 'other', balance: 500 })];
    const snapshot: BalanceSnapshot = { date: '2026-01-01', balancesByAccountId: { a: 500 } };
    expect(calculateNetWorth(snapshot, accounts)).toBe(500);
  });

  it('defaults to 0 for accounts missing from snapshot', () => {
    const accounts = [makeAccount({ id: 'missing', type: 'depository', balance: 1000 })];
    const snapshot: BalanceSnapshot = { date: '2026-01-01', balancesByAccountId: {} };
    expect(calculateNetWorth(snapshot, accounts)).toBe(0);
  });

  it('returns 0 for empty accounts list', () => {
    const snapshot: BalanceSnapshot = { date: '2026-01-01', balancesByAccountId: {} };
    expect(calculateNetWorth(snapshot, [])).toBe(0);
  });
});

// ─── formatCurrency ───────────────────────────────────────────────────────────

describe('formatCurrency', () => {
  it('formats positive values with $ and commas', () => {
    expect(formatCurrency(12850)).toBe('$12,850.00');
  });
  it('formats negative values with − prefix', () => {
    expect(formatCurrency(-1240)).toBe('−$1,240.00');
  });
  it('always shows 2 decimal places', () => {
    expect(formatCurrency(5420)).toBe('$5,420.00');
  });
  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });
});

// ─── formatChangePercent ──────────────────────────────────────────────────────

describe('formatChangePercent', () => {
  it('shows ▲ prefix for positive', () => {
    expect(formatChangePercent(6.03)).toBe('▲ 6.03%');
  });
  it('shows ▼ prefix for negative', () => {
    expect(formatChangePercent(-2.5)).toBe('▼ 2.50%');
  });
  it('shows ▲ for zero', () => {
    expect(formatChangePercent(0)).toBe('▲ 0.00%');
  });
});

// ─── formatChangeAmount ───────────────────────────────────────────────────────

describe('formatChangeAmount', () => {
  it('shows + prefix for positive', () => {
    expect(formatChangeAmount(2340)).toBe('+$2,340.00');
  });
  it('shows − prefix for negative', () => {
    expect(formatChangeAmount(-500)).toBe('−$500.00');
  });
});

// ─── getUtilizationColor ──────────────────────────────────────────────────────

describe('getUtilizationColor', () => {
  it('returns positiveColor at or below 33%', () => {
    expect(getUtilizationColor(0, mockColors)).toBe(mockColors.positiveColor);
    expect(getUtilizationColor(33, mockColors)).toBe(mockColors.positiveColor);
  });
  it('returns cautionColor between 34% and 62%', () => {
    expect(getUtilizationColor(34, mockColors)).toBe(mockColors.cautionColor);
    expect(getUtilizationColor(62, mockColors)).toBe(mockColors.cautionColor);
  });
  it('returns warningColor between 63% and 90%', () => {
    expect(getUtilizationColor(63, mockColors)).toBe(mockColors.warningColor);
    expect(getUtilizationColor(90, mockColors)).toBe(mockColors.warningColor);
  });
  it('returns negativeColor above 90%', () => {
    expect(getUtilizationColor(91, mockColors)).toBe(mockColors.negativeColor);
    expect(getUtilizationColor(100, mockColors)).toBe(mockColors.negativeColor);
  });
});

// ─── getSectionLabel ──────────────────────────────────────────────────────────

describe('getSectionLabel', () => {
  it.each([
    ['credit_card', 'CREDIT CARDS'],
    ['depository',  'DEPOSITORY'],
    ['investment',  'INVESTMENTS'],
    ['loan',        'LOANS'],
    ['other',       'OTHER'],
  ] as const)('%s → %s', (type, label) => {
    expect(getSectionLabel(type)).toBe(label);
  });
});

// ─── isDebtType ───────────────────────────────────────────────────────────────

describe('isDebtType', () => {
  it('credit_card is debt', () => expect(isDebtType('credit_card')).toBe(true));
  it('loan is debt',        () => expect(isDebtType('loan')).toBe(true));
  it('depository is not',   () => expect(isDebtType('depository')).toBe(false));
  it('investment is not',   () => expect(isDebtType('investment')).toBe(false));
  it('other is not',        () => expect(isDebtType('other')).toBe(false));
});
