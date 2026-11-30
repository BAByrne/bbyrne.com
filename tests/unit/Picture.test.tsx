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
  const { container } = render(<Picture image={images.citeCheck} />);
  const [avif, webp] = sources(container);
  expect(avif).toHaveAttribute('type', 'image/avif');
  expect(avif).toHaveAttribute(
    'srcset',
    '/bbyrne.com/images/citeCheck-800.avif 800w, /bbyrne.com/images/citeCheck-1600.avif 1600w',
  );
  expect(avif).toHaveAttribute('sizes', '(max-width: 1040px) 100vw, 480px');
  expect(webp).toHaveAttribute('type', 'image/webp');
});

test('the img carries size, alt and loading hints', () => {
  const { container } = render(<Picture image={images.citeCheck} />);
  const img = container.querySelector('img');
  expect(img).toHaveAttribute('width', '1600');
  expect(img).toHaveAttribute('height', '972');
  expect(img).toHaveAttribute('alt', images.citeCheck.alt);
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img).toHaveAttribute('decoding', 'async');
  expect(img).toHaveAttribute('src', '/bbyrne.com/images/citeCheck-800.webp');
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

test('a sizes prop replaces image.sizes on the main sources', () => {
  const sizes = '(max-width: 899px) 100vw, 800px';
  const { container } = render(
    <Picture image={images.citeCheck} sizes={sizes} />,
  );
  for (const source of sources(container)) {
    expect(source).toHaveAttribute('sizes', sizes);
  }
});

test('without a sizes prop the main sources use image.sizes', () => {
  const { container } = render(<Picture image={images.citeCheck} />);
  for (const source of sources(container)) {
    expect(source).toHaveAttribute('sizes', images.citeCheck.sizes);
  }
});

test('the small sources keep small.sizes when sizes is set', () => {
  const { container } = render(
    <Picture
      image={images.portrait}
      small={images.headshot}
      sizes="(max-width: 899px) 100vw, 800px"
    />,
  );
  const list = sources(container);
  for (const source of list.slice(0, 2)) {
    expect(source).toHaveAttribute('sizes', images.headshot.sizes);
  }
  for (const source of list.slice(2)) {
    expect(source).toHaveAttribute('sizes', '(max-width: 899px) 100vw, 800px');
  }
});
