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

test('the left arrow draws a leftward shaft', () => {
  const { container } = render(<Arrow direction="left" />);
  expect(container.querySelector('path[d="M19 12H5"]')).not.toBeNull();
});

test('size 22 widens the svg, and the default is 16', () => {
  const big = render(<Arrow direction="right" size={22} />).container;
  expect(big.querySelector('svg')).toHaveAttribute('width', '22');
  const std = render(<Arrow direction="right" />).container;
  expect(std.querySelector('svg')).toHaveAttribute('width', '16');
});
