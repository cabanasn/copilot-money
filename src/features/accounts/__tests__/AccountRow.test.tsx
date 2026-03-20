import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { AccountRow } from '../components/AccountRow';

jest.mock('../../../hooks/useTheme', () => ({
  useTheme: () => require('../../../theme/colors').Colors.light,
}));

describe('AccountRow', () => {
  it('renders the institution name in the badge', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={0.5}
      />
    );
    expect(screen.getByText('Chase')).toBeTruthy();
  });

  it('renders the mask in the badge', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={0.5}
      />
    );
    expect(screen.getByText('1234')).toBeTruthy();
  });

  it('renders the account name in the badge', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Everyday Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={0.5}
      />
    );
    expect(screen.getByText('Everyday Checking')).toBeTruthy();
  });

  it('shows AVAILABLE label for depository accounts', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={0}
      />
    );
    expect(screen.getByText('AVAILABLE')).toBeTruthy();
  });

  it('shows BALANCE label for credit card accounts', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Card" mask="1234"
        balance={1240} type="credit_card" color="#0057FF" creditLimit={8000}
        changePercent={0}
      />
    );
    expect(screen.getByText('BALANCE')).toBeTruthy();
  });

  it('shows BALANCE label for loan accounts', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Loan" mask="1234"
        balance={18400} type="loan" color="#0057FF" creditLimit={null}
        changePercent={0}
      />
    );
    expect(screen.getByText('BALANCE')).toBeTruthy();
  });

  it('shows balance as positive dollar amount', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={5420} type="depository" color="#0057FF" creditLimit={null}
        changePercent={0}
      />
    );
    expect(screen.getByText('$5,420.00')).toBeTruthy();
  });

  it('shows UTILIZED column for credit card with percentage', () => {
    render(
      <AccountRow
        id="cc" institution="Chase" name="Card" mask="1234"
        balance={1240} type="credit_card" color="#0057FF" creditLimit={8000}
        changePercent={0}
      />
    );
    expect(screen.getByText('UTILIZED')).toBeTruthy();
    expect(screen.getByTestId('utilization-dot-cc')).toBeTruthy();
  });

  it('shows CHANGE column for depository with arrow', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={2.5}
      />
    );
    expect(screen.getByText('CHANGE')).toBeTruthy();
    expect(screen.getByText('▲ 2.50%')).toBeTruthy();
  });

  it('shows negative change with ▼', () => {
    render(
      <AccountRow
        id="acc-1" institution="Chase" name="Checking" mask="1234"
        balance={1000} type="depository" color="#0057FF" creditLimit={null}
        changePercent={-1.2}
      />
    );
    expect(screen.getByText('▼ 1.20%')).toBeTruthy();
  });
});
