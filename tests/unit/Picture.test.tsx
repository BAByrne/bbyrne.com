import { render } from '@testing-library/react';
import { Picture } from '../../components/Picture';
import { images } from '../../content/images';

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/bbyrne.com');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const sources = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('source'));

test('renders AVIF before WebP with w descriptors and the base path', () => {
  const { container } = render(<Picture image={images.businessInsider} />);
  const [avif, webp] = sources(container);
  expect(avif).toHaveAttribute('type', 'image/avif');
  expect(avif).toHaveAttribute(
    'srcset',
    '/bbyrne.com/images/businessInsider-300.avif 300w, /bbyrne.com/images/businessInsider-600.avif 600w',
  );
  expect(avif).toHaveAttribute('sizes', '300px');
  expect(webp).toHaveAttribute('type', 'image/webp');
});

test('the img carries size, alt and loading hints', () => {
  const { container } = render(<Picture image={images.businessInsider} />);
  const img = container.querySelector('img');
  expect(img).toHaveAttribute('width', '600');
  expect(img).toHaveAttribute('height', '364');
  expect(img).toHaveAttribute('alt', images.businessInsider.alt);
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img).toHaveAttribute('decoding', 'async');
  expect(img).toHaveAttribute(
    'src',
    '/bbyrne.com/images/businessInsider-300.webp',
  );
});

test('a small image gets media-limited sources first', () => {
  const { container } = render(
    <Picture image={images.portrait} small={images.headshot} />,
  );
  const list = sources(container);
  expect(list).toHaveLength(4);
  for (const source of list.slice(0, 2)) {
    expect(source).toHaveAttribute('media', '(max-width: 899px)');
    expect(source).toHaveAttribute('width', '480');
    expect(source).toHaveAttribute('height', '480');
  }
  for (const source of list.slice(2)) {
    expect(source).not.toHaveAttribute('media');
  }
});
