import { renderHook, waitFor } from '@testing-library/react-native';
import { useCategories } from '../useCategories';

const mockCategories = [
  { id: 'cat_food', name: 'Food & Drink', emoji: '🍔', color: '#FF6B6B' },
];

jest.mock('../../../../db/client', () => ({
  db: {
    select: jest.fn(() => ({ from: jest.fn(() => ({ all: jest.fn(() => mockCategories) })) })),
  },
}));

describe('useCategories', () => {
  it('returns categories from the database', async () => {
    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.categories).toHaveLength(1);
    expect(result.current.categories[0].id).toBe('cat_food');
  });
});

describe('useCategories — error', () => {
  it('sets error and isLoading=false when db throws', async () => {
    const { db } = require('../../../../db/client');
    (db.select as jest.Mock).mockImplementationOnce(() => {
      throw new Error('db failure');
    });
    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isLoading).toBe(false);
  });
});
