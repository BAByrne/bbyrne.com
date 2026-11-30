// @vitest-environment node
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

type Update = {
  'package-ecosystem': string;
  directory: string;
  schedule: { interval: string };
  'commit-message': Record<string, string>;
  groups?: Record<string, { patterns?: string[]; 'update-types'?: string[] }>;
  ignore?: { 'dependency-name': string; 'update-types': string[] }[];
};

const config = parse(readFileSync('.github/dependabot.yml', 'utf8')) as {
  version: number;
  updates: Update[];
};
const byEcosystem = (name: string) =>
  config.updates.find((u) => u['package-ecosystem'] === name)!;

describe('dependabot config', () => {
  it('uses version 2', () => {
    expect(config.version).toBe(2);
  });

  it.each(['npm', 'github-actions'])(
    'updates %s weekly at the root',
    (name) => {
      const update = byEcosystem(name);
      expect(update.directory).toBe('/');
      expect(update.schedule.interval).toBe('weekly');
    },
  );

  it.each(['npm', 'github-actions'])(
    'prefixes %s commits with chore and a scope',
    (name) => {
      expect(byEcosystem(name)['commit-message']).toEqual({
        prefix: 'chore',
        'prefix-development': 'chore',
        include: 'scope',
      });
    },
  );

  it('ignores the deliberately pinned majors and minors', () => {
    expect(byEcosystem('npm').ignore).toEqual([
      {
        'dependency-name': 'eslint',
        'update-types': ['version-update:semver-major'],
      },
      {
        'dependency-name': 'typescript',
        'update-types': [
          'version-update:semver-minor',
          'version-update:semver-major',
        ],
      },
      {
        'dependency-name': '@types/node',
        'update-types': ['version-update:semver-major'],
      },
    ]);
  });

  it('groups next packages first, then other minor and patch updates', () => {
    const entries = Object.entries(byEcosystem('npm').groups ?? {});
    expect(entries.map(([name]) => name)).toEqual(['next', 'minor-and-patch']);
    expect(entries[0]?.[1].patterns).toEqual([
      'next',
      '@next/*',
      'eslint-config-next',
    ]);
    expect(entries[1]?.[1]['update-types']).toEqual(['minor', 'patch']);
  });
});
