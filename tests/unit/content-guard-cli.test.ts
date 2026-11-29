// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const script = resolve(__dirname, '../../scripts/content-guard.mjs');
const SECRET = 'neutral secret phrase';

let dir: string;
let rulesPath: string;

// Child processes must never see the caller's git environment: under a git
// hook, GIT_DIR / GIT_INDEX_FILE / GIT_WORK_TREE would point at the real repo.
// Global and system config are disabled too (no stray hooksPath or signing).
const isolatedEnv = (): NodeJS.ProcessEnv => {
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith('GIT_')) delete env[key];
  }
  delete env.CONTENT_GUARD_RULES;
  env.GIT_CONFIG_GLOBAL = '/dev/null';
  env.GIT_CONFIG_NOSYSTEM = '1';
  return env;
};

const gitIn = (cwd: string, ...args: string[]) =>
  spawnSync('git', args, { cwd, env: isolatedEnv(), encoding: 'utf8' });

const git = (...args: string[]) => gitIn(dir, ...args);

const runGuard = (rules?: string | null) => {
  const env = isolatedEnv();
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
  const sub = (...args: string[]) => gitIn(join(dir, 'sub'), ...args);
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

test('exits 1 with a fixed line when run outside a git repository', () => {
  const plain = mkdtempSync(join(tmpdir(), 'content-guard-plain-'));
  try {
    const r = spawnSync('node', [script], {
      cwd: plain,
      env: { ...isolatedEnv(), CONTENT_GUARD_RULES: rulesPath },
      encoding: 'utf8',
    });
    expect(r.status).toBe(1);
    expect(r.stderr.trim()).toBe('content guard: cannot read the git index');
  } finally {
    rmSync(plain, { recursive: true, force: true });
  }
});

const runMessage = (messageFile: string, rules?: string | null) => {
  const env = isolatedEnv();
  if (rules) env.CONTENT_GUARD_RULES = rules;
  return spawnSync('node', [script, '--message', messageFile], {
    cwd: dir,
    env,
    encoding: 'utf8',
  });
};

test('message mode skips with exit 0 when no rules file is configured', () => {
  const message = join(dir, 'MSG');
  writeFileSync(message, `about ${SECRET}`);
  const r = runMessage(message);
  expect(r.status).toBe(0);
  expect(r.stdout).toContain('content guard: no rules file, skipping');
});

test('message mode refuses a matching message without printing it', () => {
  const message = join(dir, 'MSG');
  writeFileSync(message, `feat: about ${SECRET}\n`);
  const r = runMessage(message, rulesPath);
  expect(r.status).toBe(1);
  expect(r.stderr.trim()).toBe(
    'content guard: commit message matches private pattern #1',
  );
  expect(r.stderr + r.stdout).not.toContain(SECRET);
});

test('message mode passes a clean message', () => {
  const message = join(dir, 'MSG');
  writeFileSync(message, 'feat: add a thing\n');
  expect(runMessage(message, rulesPath).status).toBe(0);
});

test('message mode exits 1 with a fixed line when the message cannot be read', () => {
  const r = runMessage(join(dir, 'missing-message'), rulesPath);
  expect(r.status).toBe(1);
  expect(r.stderr.trim()).toBe('content guard: cannot read the commit message');
});
