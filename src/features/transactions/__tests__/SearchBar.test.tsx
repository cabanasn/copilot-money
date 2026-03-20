import { render, screen, fireEvent } from '@testing-library/react-native';
import { SearchBar } from '../components/SearchBar';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

const noop = () => {};

describe('SearchBar', () => {
  it('calls onQueryChange with typed text', () => {
    const onQueryChange = jest.fn();
    render(<SearchBar onQueryChange={onQueryChange} activeFilterCount={0} onFilterPress={noop} />);
    fireEvent.changeText(screen.getByPlaceholderText('Search'), 'star');
    expect(onQueryChange).toHaveBeenCalledWith('star');
  });

  it('does not receive a value prop (uncontrolled)', () => {
    render(<SearchBar onQueryChange={noop} activeFilterCount={0} onFilterPress={noop} />);
    const input = screen.getByPlaceholderText('Search');
    // uncontrolled: no value prop means the element has no controlled value attribute
    expect(input.props.value).toBeUndefined();
  });

  it('shows badge with count when activeFilterCount > 0', () => {
    render(<SearchBar onQueryChange={noop} activeFilterCount={2} onFilterPress={noop} />);
    expect(screen.getByText('2')).toBeTruthy();
  });

  it('shows no badge when activeFilterCount is 0', () => {
    render(<SearchBar onQueryChange={noop} activeFilterCount={0} onFilterPress={noop} />);
    expect(screen.queryByTestId('filter-badge')).toBeNull();
  });

  it('calls onFilterPress when filter icon is tapped', () => {
    const onFilterPress = jest.fn();
    render(<SearchBar onQueryChange={noop} activeFilterCount={0} onFilterPress={onFilterPress} />);
    fireEvent.press(screen.getByTestId('filter-button'));
    expect(onFilterPress).toHaveBeenCalledTimes(1);
  });
});
