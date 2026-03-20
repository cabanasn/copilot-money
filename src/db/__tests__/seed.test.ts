import { seedIfNeeded } from '../seed';

// Mock the db module so no real SQLite is used
jest.mock('../client', () => ({
  db: {
    select: jest.fn(() => ({
      from: jest.fn(() => ({
        where: jest.fn(() => ({ get: jest.fn(() => undefined) })), // not yet seeded
      })),
    })),
    insert: jest.fn(() => ({
      values: jest.fn(() => ({
        run: jest.fn(),
        onConflictDoNothing: jest.fn(() => ({ run: jest.fn() })),
      })),
    })),
  },
}));

describe('seedIfNeeded', () => {
  it('inserts accounts when db is not seeded', async () => {
    const { db } = require('../client');
    await seedIfNeeded();
    // insert was called (accounts, categories, transactions, etc.)
    expect(db.insert).toHaveBeenCalled();
  });

  it('skips seeding when meta flag is already set', async () => {
    const { db } = require('../client');
    // Reset and return "already seeded"
    db.select.mockReturnValue({
      from: jest.fn(() => ({
        where: jest.fn(() => ({ get: jest.fn(() => ({ key: 'seeded', value: '1' })) })),
      })),
    });
    db.insert.mockClear();
    await seedIfNeeded();
    expect(db.insert).not.toHaveBeenCalled();
  });
});
