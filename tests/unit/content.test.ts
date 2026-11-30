import { describe, expect, it } from 'vitest';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { skillGroups } from '@/content/skills';
import { stats } from '@/content/stats';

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

  it('links the Business Insider source from the featured project', () => {
    const featured = projects.find((p) => p.layout === 'featured')!;
    expect(featured.links).toHaveLength(1);
    expect(featured.links[0]!.href).toMatch(
      /^https:\/\/www\.businessinsider\.com\//,
    );
  });
});
