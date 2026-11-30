// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  caseStudySlugs,
  parseFrontmatter,
  readCaseStudySource,
  sectionsFromSource,
} from '../../lib/case-studies';

const dirs: string[] = [];
afterAll(() =>
  dirs.forEach((d) => rmSync(d, { recursive: true, force: true })),
);

const complete = () => ({
  title: 'T',
  kicker: 'K',
  lede: 'L',
  meta: [
    { label: 'A', value: 'a', href: 'https://example.com' },
    { label: 'B', value: 'b' },
  ],
  figure: { image: 'citeCheck', caption: 'C' },
  summary: { problem: 'p', built: 'b', outcome: 'o' },
});

describe('caseStudySlugs', () => {
  it('lists sorted .mdx basenames only', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cs-'));
    dirs.push(dir);
    for (const f of ['b.mdx', 'a.mdx', 'notes.txt'])
      writeFileSync(join(dir, f), 'x');
    expect(caseStudySlugs(dir)).toEqual(['a', 'b']);
  });
});

describe('parseFrontmatter', () => {
  it('returns a complete value unchanged', () => {
    const value = complete();
    expect(parseFrontmatter(value, 'demo')).toEqual(value);
  });

  const bad = (
    mutate: (v: ReturnType<typeof complete>) => void,
    message: string,
  ) => {
    const v = complete();
    mutate(v);
    expect(() => parseFrontmatter(v, 'demo')).toThrow(message);
  };

  it('rejects a missing title', () =>
    bad((v) => {
      delete (v as Partial<typeof v>).title;
    }, 'case study demo: title must be a non-empty string'));
  it('rejects an empty meta value', () =>
    bad(
      (v) => (v.meta[1]!.value = ''),
      'case study demo: meta[1].value must be a non-empty string',
    ));
  it('rejects an unknown image', () =>
    bad(
      (v) => (v.figure.image = 'nope'),
      'case study demo: figure.image must be one of portrait, headshot, citeCheck',
    ));
  it('rejects a non-https href', () =>
    bad(
      (v) => (v.meta[0]!.href = 'http://x'),
      'case study demo: meta[0].href must be an https URL',
    ));
  it('rejects a summary without outcome', () =>
    bad((v) => {
      delete (v.summary as Partial<typeof v.summary>).outcome;
    }, 'case study demo: summary.outcome must be a non-empty string'));
  it('rejects null', () =>
    expect(() => parseFrontmatter(null, 'demo')).toThrow(
      'case study demo: frontmatter must be an object',
    ));
});

describe('sectionsFromSource', () => {
  it('finds ## headings outside code and frontmatter, with unique ids', () => {
    const source = [
      '---',
      'title: T',
      '## Not in frontmatter',
      '---',
      '',
      '## Context',
      'text',
      '## My role',
      '```',
      '## Not a heading',
      '```',
      '### Sub',
      '## Results',
      '## Results',
    ].join('\n');
    expect(sectionsFromSource(source)).toEqual([
      { id: 'context', label: 'Context' },
      { id: 'my-role', label: 'My role' },
      { id: 'results', label: 'Results' },
      { id: 'results-1', label: 'Results' },
    ]);
  });
});

describe('sectionsFromSource, heading edge cases', () => {
  it('counts headings of every level toward duplicate ids', () => {
    const source = ['### Results', '## Results'].join('\n');
    expect(sectionsFromSource(source)).toEqual([
      { id: 'results-1', label: 'Results' },
    ]);
  });

  it('strips an ATX closing sequence and extra leading space', () => {
    expect(sectionsFromSource('##   Foo ##  \n')).toEqual([
      { id: 'foo', label: 'Foo' },
    ]);
  });
});

describe('real case studies', () => {
  it('lists slugs without throwing', () => {
    expect(Array.isArray(caseStudySlugs())).toBe(true);
  });

  for (const slug of caseStudySlugs()) {
    it(`${slug} has sections`, () => {
      expect(
        sectionsFromSource(readCaseStudySource(slug)).length,
      ).toBeGreaterThan(0);
    });
  }
});
