import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { TabScreen } from '../TabScreen';

describe('TabScreen', () => {
  it('renders children when active', () => {
    render(<TabScreen isActive={true}><Text>Content</Text></TabScreen>);
    expect(screen.getByText('Content')).toBeTruthy();
  });

  it('hides children when inactive by setting opacity 0 and absolute position', () => {
    render(<TabScreen isActive={false}><Text>Hidden</Text></TabScreen>);
    const el = screen.UNSAFE_getByType(Text);
    expect(el.parent?.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ opacity: 0, position: 'absolute' })])
    );
  });
});
