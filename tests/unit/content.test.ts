import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { skillGroups } from '@/content/skills';
import { stats } from '@/content/stats';
import { caseStudySlugs, parseFrontmatter } from '@/lib/case-studies';

const WORK_DIR = 'content/work';
const caseStudyFiles = readdirSync(WORK_DIR).filter((f) => f.endsWith('.mdx'));

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(strings);
  }
  return [];
};

describe('projects', () => {
  it('lists the four projects in order', () => {
    expect(projects.map((p) => p.id)).toEqual([
      'cite-check-report',
      'live-tail',
      'log-group-selector',
      'vieux-component-library',
    ]);
    expect(projects.map((p) => p.layout)).toEqual([
      'featured',
      'half',
      'half',
      'wide',
    ]);
    expect(projects.map((p) => p.number)).toEqual(['01', '02', '03', '04']);
  });

  it('fills every case study row', () => {
    for (const p of projects) {
      expect(p.title).not.toBe('');
      expect(p.problem).not.toBe('');
      expect(p.built).not.toBe('');
      expect(p.outcome).not.toBe('');
      for (const link of p.links) expect(link.href).toMatch(/^https:\/\//);
    }
  });

  it('badges only the first project', () => {
    expect(projects.map((p) => p.badge !== undefined)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});

describe('case-study links', () => {
  it('points only at real case studies, and only on the featured project', () => {
    const slugs = caseStudySlugs();
    for (const p of projects) {
      if (p.caseStudy) expect(slugs).toContain(p.caseStudy);
    }
    expect(projects.filter((p) => p.caseStudy).map((p) => p.id)).toEqual([
      'cite-check-report',
    ]);
  });
});

describe('stats and skills', () => {
  it('has four stats', () => {
    expect(stats).toHaveLength(4);
  });

  it('has the five skill groups', () => {
    expect(skillGroups.map((g) => g.title)).toEqual([
      'Front end',
      'Back end & integrations',
      'Cloud, DevOps & quality',
      'AI engineering',
      'Design',
    ]);
  });
});

describe('content rules', () => {
  it('never states a firm count', () => {
    const all = strings([site, projects, stats, skillGroups]);
    for (const text of all) {
      expect(text).not.toMatch(/\d[\d,.]*\s*k?\+?\s+(law\s+)?firms/i);
    }
  });

  it('never states a firm count in a case study file', () => {
    expect(caseStudyFiles.length).toBeGreaterThan(0);
    for (const file of caseStudyFiles) {
      const raw = readFileSync(`${WORK_DIR}/${file}`, 'utf8');
      expect(raw).not.toMatch(/\d[\d,.]*\s*k?\+?\s+(law\s+)?firms/i);
    }
  });

  it('links the Business Insider source from the featured project', () => {
    const featured = projects.find((p) => p.layout === 'featured')!;
    expect(featured.links).toHaveLength(1);
    expect(featured.links[0]!.href).toMatch(
      /^https:\/\/www\.businessinsider\.com\//,
    );
  });
});

describe('case study files', () => {
  it.each(caseStudyFiles)('%s has valid frontmatter', (file) => {
    const raw = readFileSync(`${WORK_DIR}/${file}`, 'utf8');
    const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1];
    expect(block).toBeDefined();
    expect(() =>
      parseFrontmatter(parse(block ?? ''), file.replace(/\.mdx$/, '')),
    ).not.toThrow();
  });
});

describe('analytics settings', () => {
  it('has a measurement id and bare lowercase hosts', () => {
    expect(site.analytics.measurementId).toMatch(/^G-[A-Z0-9]+$/);
    expect(site.analytics.hosts.length).toBeGreaterThan(0);
    for (const host of site.analytics.hosts) {
      expect(host).toMatch(/^[a-z0-9]+([.-][a-z0-9]+)*$/);
    }
  });
});
