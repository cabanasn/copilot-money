import { renderHook, waitFor } from '@testing-library/react-native';
import { useTransactions } from '../useTransactions';

const mockTransactions = [
  { id: 'tx_1', accountId: 'a1', name: 'Starbucks', amount: 5.50,
    date: '2026-03-01', type: 'regular', categoryId: 'cat_food', isExcluded: false },
];

jest.mock('../../../../db/client', () => ({
  db: {
    select: jest.fn(() => ({ from: jest.fn(() => ({ all: jest.fn(() => mockTransactions) })) })),
  },
}));

describe('useTransactions', () => {
  it('returns transactions from the database', async () => {
    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.transactions).toHaveLength(1);
    expect(result.current.transactions[0].name).toBe('Starbucks');
  });
});

describe('useTransactions — error', () => {
  it('sets error and isLoading=false when db throws', async () => {
    const { db } = require('../../../../db/client');
    (db.select as jest.Mock).mockImplementationOnce(() => {
      throw new Error('db failure');
    });
    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isLoading).toBe(false);
  });
});
