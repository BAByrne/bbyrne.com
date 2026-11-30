// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findLinkProblems } from '../../scripts/check-links.mjs';

const script = join(process.cwd(), 'scripts', 'check-links.mjs');
const dirs: string[] = [];

function fixture(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'check-links-'));
  dirs.push(dir);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

test('accepts a link that carries the base path and exists', () => {
  const dir = fixture({
    'index.html': '<a href="/bbyrne.com/x.pdf">x</a>',
    'x.pdf': 'pdf',
  });
  expect(findLinkProblems(dir, '/bbyrne.com')).toEqual([]);
});

test('flags a root-relative link without the base path', () => {
  const dir = fixture({
    'index.html': '<a href="/x.pdf">x</a>',
    'x.pdf': 'pdf',
  });
  expect(findLinkProblems(dir, '/bbyrne.com')).toEqual([
    { page: 'index.html', url: '/x.pdf', reason: 'missing base path' },
  ]);
});

test('flags a link to a file that does not exist', () => {
  const dir = fixture({ 'index.html': '<a href="/gone.pdf">x</a>' });
  expect(findLinkProblems(dir, '')).toEqual([
    { page: 'index.html', url: '/gone.pdf', reason: 'not found' },
  ]);
});

test('resolves pages, folders, fragments and query strings', () => {
  const dir = fixture({
    'index.html':
      '<a href="/">a</a><a href="/#work">b</a><a href="/work/">c</a><link href="/a.css?v=1">',
    'work/index.html': '<p>work</p>',
    'a.css': 'body{}',
  });
  expect(findLinkProblems(dir, '')).toEqual([]);
});

test('ignores absolute, protocol-relative, fragment, mailto and data URLs', () => {
  const dir = fixture({
    'index.html': `<a href="https://example.com/x">a</a>
      <a href="//cdn.example/x">b</a><a href="#main">c</a>
      <a href="mailto:a@b.c">d</a><img src="data:image/png;base64,AAAA">`,
  });
  expect(findLinkProblems(dir, '/bbyrne.com')).toEqual([]);
});

test('checks src, every srcset candidate and CSS url() references', () => {
  const dir = fixture({
    'index.html':
      '<img src="/a.png" srcset="/b.png 1x, /c.png 2x"><link rel="stylesheet" href="/s.css">',
    'a.png': '',
    'b.png': '',
    's.css': 'a{background:url(/d.png)} b{background:url("/e.png")}',
  });
  const problems = findLinkProblems(dir, '');
  expect(problems.map((p) => [p.page, p.url]).sort()).toEqual([
    ['index.html', '/c.png'],
    ['s.css', '/d.png'],
    ['s.css', '/e.png'],
  ]);
});

const run = (dir: string, ...args: string[]) =>
  spawnSync('node', [script, ...args], {
    cwd: dir,
    encoding: 'utf8',
  });

test('CLI exits 1 and names the broken link', () => {
  const dir = fixture({ 'out/index.html': '<a href="/x.pdf">x</a>' });
  const result = run(dir, '/bbyrne.com');
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(
    'check links: index.html: /x.pdf (missing base path)',
  );
});

test('CLI exits 0 when every link resolves', () => {
  const dir = fixture({
    'out/index.html': '<a href="/x.pdf">x</a>',
    'out/x.pdf': '',
  });
  expect(run(dir).status).toBe(0);
});

test('CLI exits 1 when there are no pages', () => {
  const dir = fixture({ 'out/readme.txt': 'x' });
  const result = run(dir);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('check links: no pages found');
});
