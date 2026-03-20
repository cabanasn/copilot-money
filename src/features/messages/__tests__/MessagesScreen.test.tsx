import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { MessagesScreen } from '../MessagesScreen';
import { Colors } from '../../../theme/colors';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

describe('MessagesScreen', () => {
  const onClose = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    onClose.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the greeting message on open', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    expect(screen.getByText(/Copilot assistant/i)).toBeTruthy();
  });

  it('shows Copilot Support in the header', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    expect(screen.getByText('Copilot Support')).toBeTruthy();
  });

  it('calls onClose when the close button is pressed', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.press(screen.getByTestId('messages-close-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('send button is disabled when input is empty', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    expect(screen.getByTestId('send-button')).toBeDisabled();
  });

  it('send button is enabled when input has text', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello');
    expect(screen.getByTestId('send-button')).not.toBeDisabled();
  });

  it('appends the user message on send', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello there');
    fireEvent.press(screen.getByTestId('send-button'));
    expect(screen.getByText('Hello there')).toBeTruthy();
  });

  it('clears the input after send', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello');
    fireEvent.press(screen.getByTestId('send-button'));
    expect(screen.getByTestId('message-input').props.value).toBe('');
  });

  it('shows the typing indicator after send', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello');
    fireEvent.press(screen.getByTestId('send-button'));
    expect(screen.getByTestId('typing-indicator')).toBeTruthy();
  });

  it('send button is disabled while typing indicator is shown', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello');
    fireEvent.press(screen.getByTestId('send-button'));
    fireEvent.changeText(screen.getByTestId('message-input'), 'Another message');
    expect(screen.getByTestId('send-button')).toBeDisabled();
  });

  it('shows the canned reply after 1000ms and hides typing indicator', () => {
    render(<MessagesScreen visible onClose={onClose} />);
    fireEvent.changeText(screen.getByTestId('message-input'), 'Hello');
    fireEvent.press(screen.getByTestId('send-button'));
    act(() => { jest.advanceTimersByTime(1000); });
    expect(screen.getByText(/Thanks for reaching out/i)).toBeTruthy();
    expect(screen.queryByTestId('typing-indicator')).toBeNull();
  });
});
