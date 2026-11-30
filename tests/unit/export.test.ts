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

const home = () => readFileSync('out/index.html', 'utf8');

test('Geist sans and mono are self-hosted and preloaded', () => {
  const preloads = [
    ...home().matchAll(/<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>/g),
  ];
  expect(preloads.length).toBeGreaterThanOrEqual(2);
  for (const [tag] of preloads) {
    const href = /\bhref="([^"]+\.woff2)"/.exec(tag)?.[1];
    expect(href).toBeDefined();
    expect(existsSync(`out${href}`)).toBe(true);
  }
});

test('no font or stylesheet is loaded from another origin', () => {
  expect(home()).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  expect(home()).not.toMatch(
    /<link\b[^>]*rel="stylesheet"[^>]*href="(https?:)?\/\//,
  );
});

test('every page has one main landmark with id "main" and a skip link to it', () => {
  for (const page of ['out/index.html', 'out/404.html']) {
    const html = readFileSync(page, 'utf8');
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).toMatch(/<main\b[^>]*id="main"/);
    expect(html).toMatch(/<a\b[^>]*href="#main"[^>]*>Skip to content<\/a>/);
  }
});

test('every img declares size, alt and lazy async loading', () => {
  for (const [tag] of home().matchAll(/<img\b[^>]*>/g)) {
    expect(tag).toMatch(/\bwidth="\d+"/);
    expect(tag).toMatch(/\bheight="\d+"/);
    expect(tag).toMatch(/\balt="/);
    expect(tag).toMatch(/\bloading="lazy"/);
    expect(tag).toMatch(/\bdecoding="async"/);
  }
});
