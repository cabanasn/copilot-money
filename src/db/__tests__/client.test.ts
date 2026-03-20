// Confirms the client module can be imported in a test environment
// without throwing "expo-sqlite not available" errors.
import '../client';

test('db client imports without error', () => {
  // If this file loads, the mock is working correctly.
  expect(true).toBe(true);
});
