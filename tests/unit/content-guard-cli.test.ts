// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const script = resolve(__dirname, '../../scripts/content-guard.mjs');
const SECRET = 'neutral secret phrase';

let dir: string;
let rulesPath: string;

const git = (...args: string[]) =>
  spawnSync('git', args, { cwd: dir, encoding: 'utf8' });

const runGuard = (rules?: string | null) => {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.CONTENT_GUARD_RULES;
  if (rules) env.CONTENT_GUARD_RULES = rules;
  return spawnSync('node', [script], { cwd: dir, env, encoding: 'utf8' });
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'content-guard-'));
  git('init', '-q');
  git('config', 'user.name', 'Guard Test');
  git('config', 'user.email', 'guard@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  rulesPath = join(dir, '..', `${dir.split('/').pop()}-rules.json`);
  writeFileSync(rulesPath, JSON.stringify({ patterns: [SECRET], sha256: [] }));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(rulesPath, { force: true });
});

test('skips with exit 0 when no rules file is configured', () => {
  const r = runGuard();
  expect(r.status).toBe(0);
  expect(r.stdout).toContain('content guard: no rules file, skipping');
});

test('skips with exit 0 when the rules file does not exist', () => {
  const r = runGuard(join(dir, 'missing.json'));
  expect(r.status).toBe(0);
  expect(r.stdout).toContain('no rules file, skipping');
});

test('refuses staged content that matches, naming the pattern by number', () => {
  writeFileSync(join(dir, 'a.txt'), `about ${SECRET}`);
  git('add', 'a.txt');
  const r = runGuard(rulesPath);
  expect(r.status).toBe(1);
  expect(r.stderr).toContain('a.txt matches private pattern #1');
  expect(r.stderr + r.stdout).not.toContain(SECRET);
});

test('passes staged clean content', () => {
  writeFileSync(join(dir, 'a.txt'), 'hello');
  git('add', 'a.txt');
  expect(runGuard(rulesPath).status).toBe(0);
});

test('checks the staged content, not the working tree', () => {
  writeFileSync(join(dir, 'a.txt'), `about ${SECRET}`);
  git('add', 'a.txt');
  writeFileSync(join(dir, 'a.txt'), 'clean now');
  expect(runGuard(rulesPath).status).toBe(1);
});

test('ignores unstaged working-tree content', () => {
  writeFileSync(join(dir, 'a.txt'), `about ${SECRET}`);
  expect(runGuard(rulesPath).status).toBe(0);
});

test('does not crash on a staged deletion', () => {
  writeFileSync(join(dir, 'a.txt'), 'hello');
  git('add', 'a.txt');
  git('commit', '-q', '-m', 'init');
  git('rm', '-q', 'a.txt');
  const r = runGuard(rulesPath);
  expect(r.status).toBe(0);
  expect(r.stderr).toBe('');
});

test.each([
  ['malformed JSON', `{ "patterns": ["${SECRET}"`],
  ['missing keys', JSON.stringify({ patterns: [SECRET] })],
  ['wrong types', JSON.stringify({ patterns: SECRET, sha256: [] })],
])('exits 1 with a fixed line for %s', (_name, body) => {
  writeFileSync(rulesPath, body);
  const r = runGuard(rulesPath);
  expect(r.status).toBe(1);
  expect(r.stderr.trim()).toBe('content guard: rules file is invalid');
  expect(r.stderr + r.stdout).not.toContain(SECRET);
});

test('exits 1 with a fixed line naming only the path when a staged entry cannot be read', () => {
  mkdirSync(join(dir, 'sub'));
  const sub = (...args: string[]) =>
    spawnSync('git', args, { cwd: join(dir, 'sub'), encoding: 'utf8' });
  sub('init', '-q');
  sub('config', 'user.name', 'Guard Test');
  sub('config', 'user.email', 'guard@example.invalid');
  sub('config', 'commit.gpgsign', 'false');
  writeFileSync(join(dir, 'sub', 'f.txt'), 'x');
  sub('add', 'f.txt');
  sub('commit', '-q', '-m', 'init');
  git('add', 'sub');
  const r = runGuard(rulesPath);
  expect(r.status).toBe(1);
  expect(r.stderr.trim()).toBe('content guard: cannot read sub from the index');
});
