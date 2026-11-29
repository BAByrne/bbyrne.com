import { existsSync, readFileSync } from 'node:fs';

test('export writes the home page and a not-found page', () => {
  expect(existsSync('out/index.html')).toBe(true);
  expect(existsSync('out/404.html')).toBe(true);
});

test('not-found page links back to the home page', () => {
  const html = readFileSync('out/404.html', 'utf8');
  expect(html).toContain('Page not found');
  expect(html).toMatch(/<a[^>]+href="\/"/);
});

test('home page declares an icon that exists in the export', () => {
  const html = readFileSync('out/index.html', 'utf8');
  const link = html.match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0];
  expect(link).toBeDefined();
  const href = /\bhref="([^"?#]+)/.exec(link ?? '')?.[1];
  expect(href).toBeDefined();
  expect(existsSync(`out${href}`)).toBe(true);
});
