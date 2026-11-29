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
