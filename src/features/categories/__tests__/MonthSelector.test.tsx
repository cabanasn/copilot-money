import { render, screen, fireEvent } from '@testing-library/react-native';
import { MonthSelector } from '../components/MonthSelector';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

describe('MonthSelector', () => {
  const baseProps = {
    month: '2026-03',
    onPrev: jest.fn(),
    onNext: jest.fn(),
    canGoPrev: true,
    canGoNext: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays the formatted month label', () => {
    render(<MonthSelector {...baseProps} />);
    expect(screen.getByText('March 2026')).toBeTruthy();
  });

  it('calls onPrev when prev button is pressed', () => {
    render(<MonthSelector {...baseProps} />);
    fireEvent.press(screen.getByTestId('month-prev-button'));
    expect(baseProps.onPrev).toHaveBeenCalledTimes(1);
  });

  it('calls onNext when next button is pressed', () => {
    render(<MonthSelector {...baseProps} />);
    fireEvent.press(screen.getByTestId('month-next-button'));
    expect(baseProps.onNext).toHaveBeenCalledTimes(1);
  });

  it('does not call onPrev when canGoPrev is false', () => {
    render(<MonthSelector {...baseProps} canGoPrev={false} />);
    fireEvent.press(screen.getByTestId('month-prev-button'));
    expect(baseProps.onPrev).not.toHaveBeenCalled();
  });

  it('does not call onNext when canGoNext is false', () => {
    render(<MonthSelector {...baseProps} canGoNext={false} />);
    fireEvent.press(screen.getByTestId('month-next-button'));
    expect(baseProps.onNext).not.toHaveBeenCalled();
  });

  it('prev button has reduced opacity when disabled', () => {
    render(<MonthSelector {...baseProps} canGoPrev={false} />);
    const btn = screen.getByTestId('month-prev-button');
    const flatStyle = Array.isArray(btn.props.style)
      ? Object.assign({}, ...btn.props.style)
      : btn.props.style;
    expect(flatStyle.opacity).toBe(0.3);
  });

  it('next button has full opacity when enabled', () => {
    render(<MonthSelector {...baseProps} canGoNext={true} />);
    const btn = screen.getByTestId('month-next-button');
    const flatStyle = Array.isArray(btn.props.style)
      ? Object.assign({}, ...btn.props.style)
      : btn.props.style;
    expect(flatStyle.opacity).toBe(1);
  });
});
