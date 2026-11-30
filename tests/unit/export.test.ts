import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { caseStudySlugs } from '../../lib/case-studies';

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
  expect(link).toContain('type="image/svg+xml"');
  const href = /\bhref="([^"?#]+)/.exec(link ?? '')?.[1];
  expect(href).toBeDefined();
  expect(existsSync(`out${href}`)).toBe(true);
});

const CASE_STUDY = 'out/work/cite-check-report/index.html';
const PAGES = ['out/index.html', 'out/404.html', CASE_STUDY];
const caseStudy = () => readFileSync(CASE_STUDY, 'utf8');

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
  for (const page of PAGES) {
    const html = readFileSync(page, 'utf8');
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).toMatch(/<main\b[^>]*id="main"/);
    expect(html).toMatch(/<a\b[^>]*href="#main"[^>]*>Skip to content<\/a>/);
  }
});

test('every img declares size, alt and lazy async loading', () => {
  for (const html of [home(), caseStudy()]) {
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      expect(tag).toMatch(/\bwidth="\d+"/);
      expect(tag).toMatch(/\bheight="\d+"/);
      expect(tag).toMatch(/\balt="/);
      expect(tag).toMatch(/\bloading="lazy"/);
      expect(tag).toMatch(/\bdecoding="async"/);
    }
  }
});

describe('case study page', () => {
  it('exports one page under out/work for each case study file', () => {
    expect(readdirSync('out/work').sort()).toEqual(caseStudySlugs());
  });

  it('has one h1 with the title, and the document title', () => {
    const html = caseStudy();
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(/<h1\b[^>]*>Cite Check Report<\/h1>/);
    expect(html).toContain(
      '<title>Cite Check Report — Brian Byrne case study</title>',
    );
  });

  it('has exactly one img, the cleared screenshot', () => {
    const tags = caseStudy().match(/<img\b[^>]*>/g) ?? [];
    expect(tags).toHaveLength(1);
    expect(tags[0]).toContain('citeCheck-800.webp');
  });

  it('keeps the nav in step with the prose sections', () => {
    const html = caseStudy();
    const list = /<ol\b[^>]*>([\s\S]*?)<\/ol>/.exec(
      /<nav\b[^>]*aria-labelledby="case-study-nav-heading"[^>]*>([\s\S]*?)<\/nav>/.exec(
        html,
      )?.[1] ?? '',
    )?.[1];
    const hrefs = [...(list ?? '').matchAll(/href="#([^"]+)"/g)].map(
      (m) => m[1],
    );
    const ids = [...html.matchAll(/<h2\b[^>]*\bid="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((id) => id !== 'case-study-nav-heading');
    expect(hrefs).toHaveLength(6);
    expect(hrefs).toEqual(ids);
  });

  it('has a back-to-top link whose target exists', () => {
    const html = caseStudy();
    expect(html).toMatch(/<a\b[^>]*href="#top"/);
    expect(html).toMatch(/<header\b[^>]*id="top"/);
  });
});

describe('canonical URLs and social metadata', () => {
  const tag = (html: string, re: RegExp) =>
    [...html.matchAll(re)].map((m) => m[1]);
  const canonicals = (html: string) =>
    tag(html, /<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/g);
  const ogUrls = (html: string) =>
    tag(html, /<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent="([^"]+)"/g);
  const ogTypes = (html: string) =>
    tag(html, /<meta\b[^>]*\bproperty="og:type"[^>]*\bcontent="([^"]+)"/g);

  it.each([
    ['out/index.html', 'https://bbyrne.com/', 'website'],
    [CASE_STUDY, 'https://bbyrne.com/work/cite-check-report/', 'article'],
  ])('%s has one canonical equal to og:url', (page, url, type) => {
    const html = readFileSync(page, 'utf8');
    expect(canonicals(html)).toEqual([url]);
    expect(ogUrls(html)).toEqual([url]);
    expect(ogTypes(html)).toEqual([type]);
  });

  it('keeps the not-found page out of the index with no canonical', () => {
    const html = readFileSync('out/404.html', 'utf8');
    expect(html).toMatch(/<meta\b[^>]*name="robots"[^>]*content="noindex"/);
    expect(canonicals(html)).toEqual([]);
    expect(ogUrls(html)).toEqual([]);
  });
});

describe('sitemap and robots', () => {
  it('sitemap lists the home page then each case study, and nothing else', () => {
    const xml = readFileSync('out/sitemap.xml', 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([
      'https://bbyrne.com/',
      ...caseStudySlugs().map((s) => `https://bbyrne.com/work/${s}/`),
    ]);
    expect(xml).not.toMatch(/404|_not-found/);
  });

  it('robots allows everything and names the sitemap', () => {
    const txt = readFileSync('out/robots.txt', 'utf8');
    expect(txt).toMatch(/User-Agent: \*\s+Allow: \//i);
    expect(txt).not.toMatch(/Disallow: \//);
    expect(txt).toContain('Sitemap: https://bbyrne.com/sitemap.xml');
  });
});

describe('analytics loader', () => {
  const html = () => readFileSync('out/index.html', 'utf8');

  it('is inline with the real id and no config command', () => {
    expect(html()).toContain('G-VWMVRFQVS1');
    expect(html()).toContain('gtag/js?id=');
    expect(html()).not.toMatch(/gtag\(\s*["']config["']/);
  });

  it('never puts the tag in the initial HTML', () => {
    expect(html()).not.toMatch(
      /<script\b[^>]*\bsrc="[^"]*googletagmanager\.com/,
    );
  });
});

function metaContent(html: string, key: string): string | undefined {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/g)) {
    if (!new RegExp(`\\b(property|name)="${key}"`).test(tag)) continue;
    return /\bcontent="([^"]*)"/.exec(tag)?.[1];
  }
  return undefined;
}

test.each([
  ['out/index.html', 'home'],
  [CASE_STUDY, 'cite-check-report'],
])('%s has a link-preview card that exists in the export', (page, name) => {
  const html = readFileSync(page, 'utf8');
  const url = `https://bbyrne.com/og/${name}.png`;
  expect(metaContent(html, 'og:image')).toBe(url);
  expect(metaContent(html, 'twitter:image')).toBe(url);
  expect(existsSync(`out/og/${name}.png`)).toBe(true);
  expect(metaContent(html, 'og:image:width')).toBe('1200');
  expect(metaContent(html, 'og:image:height')).toBe('630');
  expect(metaContent(html, 'og:image:alt')).toBeTruthy();
  expect(metaContent(html, 'twitter:image:alt')).toBe(
    metaContent(html, 'og:image:alt'),
  );
});

test('every page links an Apple touch icon that exists in the export', () => {
  for (const page of PAGES) {
    const html = readFileSync(page, 'utf8');
    const link = html.match(/<link\b[^>]*\brel="apple-touch-icon"[^>]*>/)?.[0];
    expect(link, page).toBeDefined();
    const href = /\bhref="([^"?#]+)/.exec(link ?? '')?.[1] ?? '';
    const path = href.replace(/^https:\/\/bbyrne\.com/, '');
    expect(path).toMatch(/^\//);
    expect(existsSync(`out${path}`), page).toBe(true);
  }
});

const JSON_LD =
  /<script\b[^>]*type="application\/ld\+json"[^>]*>([^<]*)<\/script>/g;

test('home page has one Person JSON-LD block whose image exists; the case study has none', () => {
  const blocks = [...home().matchAll(JSON_LD)];
  expect(blocks).toHaveLength(1);
  const person = JSON.parse(blocks[0]?.[1] ?? '');
  expect(person['@type']).toBe('Person');
  const image = (person.image as string).replace('https://bbyrne.com', '');
  expect(image.startsWith('/')).toBe(true);
  expect(existsSync(`out${image}`)).toBe(true);
  expect(caseStudy()).not.toContain('application/ld+json');
});
