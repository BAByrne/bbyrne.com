// Renders the link-preview cards and the Apple touch icon to PNG files.
// Next's file conventions would export them without a file extension, which
// link-preview crawlers can reject, so a script writes real .png files.
import { mkdirSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement, type CSSProperties, type ReactElement } from 'react';
import { ImageResponse } from 'next/og.js';
import { parse } from 'yaml';
import { site } from '../content/site.ts';
import {
  caseStudySlugs,
  parseFrontmatter,
  readCaseStudySource,
  type CaseStudyFrontmatter,
} from '../lib/case-studies.ts';

// The light theme's values from styles/tokens.css. Satori cannot read CSS
// variables, so they are copied here.
const BG = '#f6f6f4'; // --bg
const INK = '#121214'; // --ink
const MUTED = '#55555e'; // --muted
const ACCENT = '#2f49e8'; // --accent
const LINE = '#e2e2dd'; // --line

const CARD = { width: 1200, height: 630 };
const ICON = { width: 180, height: 180 };
const PAD = 72;

const fontDir = join(process.cwd(), 'node_modules', 'geist', 'dist', 'fonts');
const FONT_FILES = [
  { name: 'Geist', weight: 400, file: 'geist-sans/Geist-Regular.ttf' },
  { name: 'Geist', weight: 600, file: 'geist-sans/Geist-SemiBold.ttf' },
  { name: 'Geist Mono', weight: 400, file: 'geist-mono/GeistMono-Regular.ttf' },
  { name: 'Geist Mono', weight: 500, file: 'geist-mono/GeistMono-Medium.ttf' },
] as const;

// Satori applies the fonts' pair-kerning (GPOS) lookups unevenly around the
// space glyph, which leaves some word gaps wider than others. Renaming the
// table in the directory makes the parser skip it, so every space is the same
// width. Glyph shapes are untouched.
function withoutKerning(font: Buffer): Buffer {
  const copy = Buffer.from(font);
  const tables = copy.readUInt16BE(4);
  for (let i = 0; i < tables; i += 1) {
    const record = 12 + i * 16;
    if (copy.toString('latin1', record, record + 4) === 'GPOS') {
      copy.write('XPOS', record, 'latin1');
    }
  }
  return copy;
}

function loadFonts() {
  return FONT_FILES.map(({ name, weight, file }) => ({
    name,
    weight,
    style: 'normal' as const,
    data: withoutKerning(readFileSync(join(fontDir, file))),
  }));
}

type Size = { width: number; height: number };

const h = createElement;
const div = (style: CSSProperties, ...children: unknown[]) =>
  h('div', { style: { display: 'flex', ...style } }, ...(children as never[]));

const frame: CSSProperties = {
  width: '100%',
  height: '100%',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: PAD,
  background: BG,
  color: INK,
  fontFamily: 'Geist',
};

// The header's BB mark, scaled up.
function mark(size: number): ReactElement {
  return div(
    {
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.round(size / 4),
      background: INK,
      color: BG,
      fontFamily: 'Geist Mono',
      fontWeight: 500,
      fontSize: Math.round(size * 0.4),
    },
    site.mark,
  );
}

function brand(): ReactElement {
  return div(
    { alignItems: 'center', gap: 20 },
    mark(56),
    div({ fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em' }, site.name),
  );
}

const mono: CSSProperties = { fontFamily: 'Geist Mono', fontSize: 26 };

export function homeCard(): ReactElement {
  const heading: CSSProperties = {
    fontSize: 76,
    fontWeight: 600,
    letterSpacing: '-0.04em',
    lineHeight: 1.06,
  };
  return div(
    frame,
    brand(),
    div(
      { flexDirection: 'column', maxWidth: 1056 },
      div(heading, site.hero.title),
      div(
        { fontSize: 44, marginTop: 28, letterSpacing: '-0.02em', color: MUTED },
        site.og.tagline,
      ),
    ),
    div(
      { alignItems: 'center', justifyContent: 'space-between' },
      div(
        {
          ...mono,
          alignItems: 'center',
          gap: 14,
          padding: '10px 24px',
          border: `2px solid ${LINE}`,
          borderRadius: 999,
          color: MUTED,
        },
        div({
          width: 14,
          height: 14,
          borderRadius: 999,
          background: ACCENT,
        }),
        div({}, site.hero.status),
      ),
      div(mono, site.og.domain),
    ),
  );
}

export function caseStudyCard(fm: CaseStudyFrontmatter): ReactElement {
  return div(
    frame,
    div(
      { flexDirection: 'column' },
      div({ ...mono, color: ACCENT }, fm.kicker),
      div(
        {
          marginTop: 28,
          fontSize: 76,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          lineHeight: 1.06,
          // Satori ignores lineClamp on flex elements, so this one is a block.
          display: 'block',
          lineClamp: 2,
        },
        fm.title,
      ),
      div(
        {
          marginTop: 28,
          fontSize: 34,
          lineHeight: 1.45,
          color: MUTED,
          display: 'block',
          lineClamp: 3,
        },
        fm.lede,
      ),
    ),
    div(
      { alignItems: 'center', justifyContent: 'space-between' },
      brand(),
      div(mono, site.og.domain),
    ),
  );
}

// The header mark filling the square. iOS rounds the corners itself.
export function appleIcon(): ReactElement {
  return div(
    {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      background: INK,
      color: BG,
      fontFamily: 'Geist Mono',
      fontWeight: 500,
      fontSize: 76,
    },
    site.mark,
  );
}

export async function renderPng(
  element: ReactElement,
  size: Size,
): Promise<Buffer> {
  const response = new ImageResponse(element, { ...size, fonts: loadFonts() });
  return Buffer.from(await response.arrayBuffer());
}

function frontmatterOf(slug: string): CaseStudyFrontmatter {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readCaseStudySource(slug));
  return parseFrontmatter(parse(match?.[1] ?? ''), slug);
}

export async function generateOgImages(outDir: string): Promise<string[]> {
  const jobs: { file: string; element: ReactElement; size: Size }[] = [
    { file: 'og/home.png', element: homeCard(), size: CARD },
    ...caseStudySlugs().map((slug) => ({
      file: `og/${slug}.png`,
      element: caseStudyCard(frontmatterOf(slug)),
      size: CARD,
    })),
    { file: 'apple-icon.png', element: appleIcon(), size: ICON },
  ];
  const written: string[] = [];
  for (const { file, element, size } of jobs) {
    const path = join(outDir, file);
    mkdirSync(dirname(path), { recursive: true });
    await writeFile(path, await renderPng(element, size));
    written.push(path);
  }
  return written;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const written = await generateOgImages('public');
  console.log(`og: wrote ${written.length} files`);
}
