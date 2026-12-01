// Loader and validation for the case-study MDX files in content/work.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import GithubSlugger from 'github-slugger';
import { images } from '../content/images.ts';
import type { SectionLink } from './active-section.ts';

export type MetaItem = { label: string; value: string; href?: string };

export type CaseStudyFrontmatter = {
  title: string;
  kicker: string;
  lede: string;
  meta: readonly MetaItem[];
  figure: { image: keyof typeof images; caption: string };
  summary: { problem: string; built: string; outcome: string };
};

const DEFAULT_DIR = join(process.cwd(), 'content', 'work');

export function caseStudySlugs(dir: string = DEFAULT_DIR): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => file.slice(0, -'.mdx'.length))
    .sort();
}

export function readCaseStudySource(
  slug: string,
  dir: string = DEFAULT_DIR,
): string {
  return readFileSync(join(dir, `${slug}.mdx`), 'utf8');
}

function fail(slug: string, path: string, expected: string): never {
  throw new Error(`case study ${slug}: ${path} must be ${expected}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, slug: string, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    fail(slug, path, 'a non-empty string');
  }
  return value;
}

function record(
  value: unknown,
  slug: string,
  path: string,
): Record<string, unknown> {
  if (!isRecord(value)) fail(slug, path, 'an object');
  return value;
}

export function parseFrontmatter(
  value: unknown,
  slug: string,
): CaseStudyFrontmatter {
  const root = record(value, slug, 'frontmatter');
  text(root.title, slug, 'title');
  text(root.kicker, slug, 'kicker');
  text(root.lede, slug, 'lede');

  if (!Array.isArray(root.meta) || root.meta.length === 0) {
    fail(slug, 'meta', 'a non-empty array');
  }
  root.meta.forEach((item: unknown, index: number) => {
    const path = `meta[${index}]`;
    const entry = record(item, slug, path);
    text(entry.label, slug, `${path}.label`);
    text(entry.value, slug, `${path}.value`);
    if (entry.href !== undefined) {
      if (
        typeof entry.href !== 'string' ||
        !entry.href.startsWith('https://')
      ) {
        fail(slug, `${path}.href`, 'an https URL');
      }
    }
  });

  const figure = record(root.figure, slug, 'figure');
  const names = Object.keys(images);
  if (typeof figure.image !== 'string' || !names.includes(figure.image)) {
    fail(slug, 'figure.image', `one of ${names.join(', ')}`);
  }
  text(figure.caption, slug, 'figure.caption');

  const summary = record(root.summary, slug, 'summary');
  for (const key of ['problem', 'built', 'outcome']) {
    text(summary[key], slug, `summary.${key}`);
  }

  return value as CaseStudyFrontmatter;
}

// One item per `##` heading outside fenced code and the frontmatter. Ids come
// from a single slugger fed every heading level, matching rehype-slug.
export function sectionsFromSource(source: string): SectionLink[] {
  const lines = source.split(/\r?\n/);
  let index = 0;
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
    if (end !== -1) index = end + 1;
  }
  const slugger = new GithubSlugger();
  const sections: SectionLink[] = [];
  let fence: string | null = null;
  for (; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1]?.charAt(0);
    if (marker) {
      if (fence === null) fence = marker;
      else if (marker === fence) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const heading = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/.exec(line);
    if (!heading) continue;
    // Normalise as the markdown parser does: drop the closing sequence.
    const label = (heading[2] ?? '')
      .trim()
      .replace(/[ \t]+#+[ \t]*$/, '')
      .replace(/^#+$/, '');
    // rehype-slug slugs every heading level with one instance.
    const id = slugger.slug(label);
    if (heading[1] === '##') sections.push({ id, label });
  }
  return sections;
}
