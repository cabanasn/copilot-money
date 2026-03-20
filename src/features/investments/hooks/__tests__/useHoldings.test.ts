import { renderHook, waitFor } from '@testing-library/react-native';
import { useHoldings } from '../useHoldings';

const mockHoldings = [
  { id: 'h_btc', ticker: 'BTC', name: 'Bitcoin', type: 'crypto',
    quantity: 0.25, lastPrice: 18000, previousClose: 18350 },
  { id: 'h_msft', ticker: 'MSFT', name: 'Microsoft', type: 'equity',
    quantity: 0.95, lastPrice: 200, previousClose: 197.5 },
];
const mockPricePoints = [
  { id: 'h_btc_2026-01-01', holdingId: 'h_btc', date: '2026-01-01', close: 17000 },
];

jest.mock('../../../../db/client', () => ({
  db: {
    select: jest.fn(() => ({
      from: jest.fn((table: any) => {
        const { holdingsTable } = require('../../../../db/schema');
        if (table === holdingsTable) {
          return { all: jest.fn(() => mockHoldings) };
        }
        return { all: jest.fn(() => mockPricePoints) };
      }),
    })),
  },
}));

describe('useHoldings', () => {
  it('returns holdings with computed display fields', async () => {
    const { result } = renderHook(() => useHoldings());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.holdings).toHaveLength(2);

    const btc = result.current.holdings.find(h => h.id === 'h_btc')!;
    expect(btc.equity).toBeCloseTo(4500);                 // 0.25 * 18000
    expect(btc.dayChangePercent).toBeCloseTo(-1.906, 1);  // (18000-18350)/18350 * 100
    expect(btc.priceHistory).toHaveLength(1);

    // allocationPercent: total equity = 4500 + 190 = 4690
    expect(btc.allocationPercent).toBeCloseTo((4500 / 4690) * 100, 1);
  });
});

describe('useHoldings — error', () => {
  it('sets error and isLoading=false when db throws', async () => {
    const { db } = require('../../../../db/client');
    (db.select as jest.Mock).mockImplementationOnce(() => {
      throw new Error('db failure');
    });
    const { result } = renderHook(() => useHoldings());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isLoading).toBe(false);
  });
});
