import { render, screen } from '@testing-library/react-native';
import { CategoryRow } from '../components/CategoryRow';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

describe('CategoryRow', () => {
  it('renders category emoji', () => {
    render(<CategoryRow name="Food" amount={320} percentage={45} emoji="🍔" color="#FF6B35" />);
    expect(screen.getByText('🍔')).toBeTruthy();
  });

  it('renders category name', () => {
    render(<CategoryRow name="Food" amount={320} percentage={45} emoji="🍔" color="#FF6B35" />);
    expect(screen.getByText('Food')).toBeTruthy();
  });

  it('renders formatted amount', () => {
    render(<CategoryRow name="Food" amount={320} percentage={45} emoji="🍔" color="#FF6B35" />);
    expect(screen.getByText('$320.00')).toBeTruthy();
  });

  it('renders percentage', () => {
    render(<CategoryRow name="Food" amount={320} percentage={45} emoji="🍔" color="#FF6B35" />);
    expect(screen.getByText('45.0%')).toBeTruthy();
  });

  it('progress bar fill width matches percentage', () => {
    render(<CategoryRow name="Food" amount={320} percentage={45} emoji="🍔" color="#FF6B35" />);
    const fillBar = screen.getByTestId('category-bar-fill');
    expect(fillBar.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ width: '45%', backgroundColor: '#FF6B35' }),
      ]),
    );
  });

  it('progress bar fill shows 0% width when percentage is zero', () => {
    render(<CategoryRow name="Food" amount={320} percentage={0} emoji="🍔" color="#FF6B35" />);
    const fillBar = screen.getByTestId('category-bar-fill');
    expect(fillBar.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ width: '0%' }),
      ]),
    );
  });
});
