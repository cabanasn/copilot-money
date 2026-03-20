import { render, screen, fireEvent } from '@testing-library/react-native';
import { Header } from '../Header';
import { ThemeProvider } from '../../../theme/ThemeContext';
import { SettingsProvider } from '../../../stores/SettingsContext';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 0, left: 0, right: 0 }),
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <SettingsProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </SettingsProvider>
  );
}

describe('Header', () => {
  it('renders Copilot title', () => {
    renderWithTheme(<Header />);
    expect(screen.getByText('Copilot')).toBeTruthy();
  });

  it('calls onSettingsPress when gear icon pressed', () => {
    const onSettings = jest.fn();
    renderWithTheme(<Header onSettingsPress={onSettings} />);
    fireEvent.press(screen.getByTestId('settings-button'));
    expect(onSettings).toHaveBeenCalledTimes(1);
  });

  it('calls onChatPress when chat icon pressed', () => {
    const onChat = jest.fn();
    renderWithTheme(<Header onChatPress={onChat} />);
    fireEvent.press(screen.getByTestId('chat-button'));
    expect(onChat).toHaveBeenCalledTimes(1);
  });
});
