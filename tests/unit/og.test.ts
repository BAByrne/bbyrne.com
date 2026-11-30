// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ReactElement, ReactNode } from 'react';
import sharp from 'sharp';
import { site } from '../../content/site';
import {
  caseStudySlugs,
  type CaseStudyFrontmatter,
} from '../../lib/case-studies';
import {
  caseStudyCard,
  generateOgImages,
  homeCard,
  renderPng,
} from '../../scripts/og.ts';

const fixture: CaseStudyFrontmatter = {
  title: 'Fixture Title',
  kicker: 'Fixture kicker',
  lede: 'A fixture lede that stands in for the real one.',
  meta: [{ label: 'Role', value: 'Fixture role' }],
  figure: { image: 'cite-check-report', caption: 'Fixture caption' },
  summary: { problem: 'p', built: 'b', outcome: 'o' },
} as unknown as CaseStudyFrontmatter;

type Node = ReactElement<{
  children?: ReactNode;
  style?: Record<string, unknown>;
}>;

function texts(node: ReactNode): string[] {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(texts);
  if (node && typeof node === 'object' && 'props' in node) {
    return texts((node as Node).props.children);
  }
  return [];
}

function find(node: ReactNode, text: string): Node | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = find(child, text);
      if (hit) return hit;
    }
    return undefined;
  }
  if (!node || typeof node !== 'object' || !('props' in node)) return undefined;
  const el = node as Node;
  const own = el.props.children;
  if (typeof own === 'string' && own === text) return el;
  return find(own, text);
}

describe('card text', () => {
  it('puts the kicker, title and lede on the case-study card, clamped', () => {
    const card = caseStudyCard(fixture);
    const all = texts(card);
    expect(all).toEqual(
      expect.arrayContaining([fixture.kicker, fixture.title, fixture.lede]),
    );
    expect(find(card, fixture.title)?.props.style?.lineClamp).toBe(2);
    expect(find(card, fixture.lede)?.props.style?.lineClamp).toBe(3);
    // Satori ignores lineClamp on flex elements, so both must be blocks.
    expect(find(card, fixture.title)?.props.style?.display).toBe('block');
    expect(find(card, fixture.lede)?.props.style?.display).toBe('block');
  });

  it('puts the name and domain on the home card', () => {
    const all = texts(homeCard());
    expect(all).toEqual(expect.arrayContaining([site.name, site.og.domain]));
  });
});

describe('generateOgImages', () => {
  const dirs: string[] = [];
  afterAll(() =>
    dirs.forEach((d) => rmSync(d, { recursive: true, force: true })),
  );

  it('writes the cards and the touch icon at their sizes', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'og-'));
    dirs.push(dir);
    const written = await generateOgImages(dir);
    const expected = [
      'og/home.png',
      ...caseStudySlugs().map((slug) => `og/${slug}.png`),
      'apple-icon.png',
    ].map((file) => join(dir, file));
    expect(written.sort()).toEqual(expected.sort());
    for (const file of expected) {
      const meta = await sharp(file).metadata();
      const touch = file.endsWith('apple-icon.png');
      expect(meta.format).toBe('png');
      expect([meta.width, meta.height]).toEqual(
        touch ? [180, 180] : [1200, 630],
      );
    }
  }, 30_000);
});

describe('line clamps', () => {
  const footerBand = async (fm: CaseStudyFrontmatter) => {
    const png = await renderPng(caseStudyCard(fm), {
      width: 1200,
      height: 630,
    });
    return sharp(png)
      .extract({ left: 0, top: 540, width: 1200, height: 90 })
      .raw()
      .toBuffer();
  };

  it('keeps the footer row in place when the title and lede are overlong', async () => {
    const long = {
      ...fixture,
      title: 'An extremely long fixture title '.repeat(8),
      lede: 'An extremely long fixture lede sentence. '.repeat(20),
    };
    const short = await footerBand(fixture);
    const clamped = await footerBand(long);
    expect(clamped.equals(short)).toBe(true);
  }, 30_000);
});
