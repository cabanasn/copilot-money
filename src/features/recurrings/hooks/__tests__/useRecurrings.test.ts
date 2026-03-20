import { renderHook, waitFor } from '@testing-library/react-native';
import { useRecurrings } from '../useRecurrings';

const mockRecurrings = [
  { id: 'rec_spotify', name: 'Spotify', emoji: '🎵',
    amount: 9.99, frequency: 'monthly', expectedDay: 1 },
];

jest.mock('../../../../db/client', () => ({
  db: {
    select: jest.fn(() => ({ from: jest.fn(() => ({ all: jest.fn(() => mockRecurrings) })) })),
  },
}));

describe('useRecurrings', () => {
  it('returns recurrings with isPaid computed', async () => {
    const { result } = renderHook(() => useRecurrings());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.recurrings).toHaveLength(1);
    expect(result.current.recurrings[0]).toHaveProperty('isPaid');
    expect(typeof result.current.recurrings[0].isPaid).toBe('boolean');
  });
});

describe('useRecurrings — error', () => {
  it('sets error and isLoading=false when db throws', async () => {
    const { db } = require('../../../../db/client');
    (db.select as jest.Mock).mockImplementationOnce(() => {
      throw new Error('db failure');
    });
    const { result } = renderHook(() => useRecurrings());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isLoading).toBe(false);
  });
});
