export const drizzle = jest.fn(() => ({
  select: jest.fn(() => ({ from: jest.fn(() => ({ where: jest.fn(() => ({ all: jest.fn(() => []), get: jest.fn(() => undefined) })), all: jest.fn(() => [] as any[]) })) })),
  insert: jest.fn(() => ({ values: jest.fn(() => ({ run: jest.fn(), onConflictDoNothing: jest.fn(() => ({ run: jest.fn() })) })) })),
}));
