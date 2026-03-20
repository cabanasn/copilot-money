import { render, screen } from '@testing-library/react-native';
import { EmptyState } from '../EmptyState';

// Stub useTheme — returns minimal color tokens this component uses
jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => ({ textMuted: '#999999', textStrong: '#1A1A1A' }),
}));

describe('EmptyState', () => {
  it('renders message only', () => {
    render(<EmptyState message="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeTruthy();
  });

  it('renders title and subtitle when provided', () => {
    render(<EmptyState message="msg" title="A Title" subtitle="A subtitle" />);
    expect(screen.getByText('A Title')).toBeTruthy();
    expect(screen.getByText('A subtitle')).toBeTruthy();
  });

  it('renders icon when provided', () => {
    render(<EmptyState message="msg" icon="🏦" />);
    expect(screen.getByText('🏦')).toBeTruthy();
  });

  it('applies textMuted color to message text', () => {
    render(<EmptyState message="Look here" />);
    const el = screen.getByText('Look here');
    expect(el.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: '#999999' })])
    );
  });
});
