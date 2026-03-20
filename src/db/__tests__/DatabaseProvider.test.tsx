import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { DatabaseProvider, useDatabase } from '../DatabaseProvider';

jest.mock('../seed', () => ({ seedIfNeeded: jest.fn().mockResolvedValue(undefined) }));

function TestChild() {
  const { isReady } = useDatabase();
  return <Text testID="status">{isReady ? 'ready' : 'loading'}</Text>;
}

describe('DatabaseProvider', () => {
  it('shows loading then transitions to ready', async () => {
    render(
      <DatabaseProvider>
        <TestChild />
      </DatabaseProvider>,
    );
    expect(screen.getByTestId('status').props.children).toBe('loading');
    await waitFor(() => {
      expect(screen.getByTestId('status').props.children).toBe('ready');
    });
  });

  it('calls seedIfNeeded on mount', async () => {
    const { seedIfNeeded } = require('../seed');
    render(<DatabaseProvider><TestChild /></DatabaseProvider>);
    await waitFor(() => expect(seedIfNeeded).toHaveBeenCalledTimes(1));
  });
});
