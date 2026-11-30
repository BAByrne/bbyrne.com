import { render } from '@testing-library/react';
import { Arrow } from '../../components/Arrow';

test.each(['right', 'up-right'] as const)(
  'the %s arrow is a decorative svg',
  (direction) => {
    const { container } = render(<Arrow direction={direction} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  },
);

test('the two directions draw different paths', () => {
  const path = (direction: 'right' | 'up-right') =>
    render(<Arrow direction={direction} />).container.querySelector('path')!
      .outerHTML;
  expect(path('right')).not.toBe(path('up-right'));
});
