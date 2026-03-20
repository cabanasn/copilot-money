import { render, screen } from '@testing-library/react-native';
import { TransactionRow } from '../components/TransactionRow';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

describe('TransactionRow', () => {
  it('renders the merchant name', () => {
    render(
      <TransactionRow
        name="Netflix" amount={-15.99}
        categoryName="Subscriptions" categoryEmoji="📺" categoryColor="#FF5733"
      />
    );
    expect(screen.getByText('Netflix')).toBeTruthy();
  });

  it('renders the formatted positive amount', () => {
    render(
      <TransactionRow
        name="Netflix" amount={-15.99}
        categoryName="Subscriptions" categoryEmoji="📺" categoryColor="#FF5733"
      />
    );
    expect(screen.getByText('$15.99')).toBeTruthy();
  });

  it('renders absolute value for negative amount (refund)', () => {
    render(
      <TransactionRow
        name="Netflix" amount={-12.00}
        categoryName="Subscriptions" categoryEmoji="📺" categoryColor="#FF5733"
      />
    );
    expect(screen.getByText('$12.00')).toBeTruthy();
  });

  it('renders the category emoji in the chip', () => {
    render(
      <TransactionRow
        name="Netflix" amount={-15.99}
        categoryName="Subscriptions" categoryEmoji="📺" categoryColor="#FF5733"
      />
    );
    expect(screen.getByText('📺')).toBeTruthy();
  });

  it('renders first word of category name uppercased in the chip', () => {
    render(
      <TransactionRow
        name="Netflix" amount={-15.99}
        categoryName="Subscriptions" categoryEmoji="📺" categoryColor="#FF5733"
      />
    );
    expect(screen.getByText('SUBSCRIPTIONS')).toBeTruthy();
  });
});
