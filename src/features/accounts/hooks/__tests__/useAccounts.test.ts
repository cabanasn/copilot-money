import { renderHook, waitFor } from '@testing-library/react-native';
import { useAccounts } from '../useAccounts';

const mockAccounts = [
  { id: 'a1', name: 'Checking', institution: 'Chase', type: 'depository',
    mask: '1234', balance: 5000, creditLimit: null, color: '#abc' },
];
const mockSnapshots = [
  { id: 'a1_2026-01-01', accountId: 'a1', date: '2026-01-01', balance: 4800 },
  { id: 'a1_2026-01-02', accountId: 'a1', date: '2026-01-02', balance: 5000 },
];

jest.mock('../../../../db/client', () => ({
  db: {
    select: jest.fn(() => ({
      from: jest.fn((table: any) => ({
        all: jest.fn(() =>
          table === require('../../../../db/schema').accountsTable
            ? mockAccounts
            : mockSnapshots,
        ),
      })),
    })),
  },
}));

describe('useAccounts', () => {
  it('returns accounts and reconstructed balanceHistory', async () => {
    const { result } = renderHook(() => useAccounts());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.accounts).toHaveLength(1);
    expect(result.current.accounts[0].id).toBe('a1');

    // balanceHistory reconstructed: one BalanceSnapshot per unique date
    expect(result.current.balanceHistory).toHaveLength(2);
    expect(result.current.balanceHistory[0]).toEqual({
      date: '2026-01-01',
      balancesByAccountId: { a1: 4800 },
    });
  });
});

describe('useAccounts — error', () => {
  it('sets error and isLoading=false when db throws', async () => {
    const { db } = require('../../../../db/client');
    (db.select as jest.Mock).mockImplementationOnce(() => {
      throw new Error('db failure');
    });
    const { result } = renderHook(() => useAccounts());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isLoading).toBe(false);
  });
});
