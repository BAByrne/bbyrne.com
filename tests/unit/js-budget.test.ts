import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { checkBudget, measurePage } from '../../scripts/js-budget.mjs';

const script = join(process.cwd(), 'scripts', 'js-budget.mjs');
const dirs: string[] = [];

function fixture(html: string, files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'js-budget-'));
  dirs.push(dir);
  writeFileSync(join(dir, 'index.html'), html);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

const gz = (text: string) => gzipSync(text).length;
const a = 'console.log("a");'.repeat(50);
const b = 'console.log("bb");'.repeat(80);

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

test('reports a page over the cap', () => {
  expect(checkBudget({ 'index.html': 2001 }, 2000)).toEqual([
    { page: 'index.html', bytes: 2001, over: true },
  ]);
});

test('passes a page at the cap', () => {
  expect(checkBudget({ 'index.html': 2000 }, 2000)).toEqual([
    { page: 'index.html', bytes: 2000, over: false },
  ]);
});

test('measures the gzip size of same-origin scripts only', () => {
  const dir = fixture(
    `<script src="/_next/a.js" async></script>
     <script src="_next/b.js"></script>
     <script src="https://example.com/x.js"></script>
     <script src="//cdn.example.com/y.js"></script>
     <script>inline()</script>`,
    { '_next/a.js': a, '_next/b.js': b },
  );
  expect(measurePage(dir, 'index.html')).toBe(gz(a) + gz(b));
});

test('skips nomodule scripts, which modern browsers never download', () => {
  const dir = fixture(
    `<script src="/_next/a.js" async></script>
     <script src="/_next/b.js" noModule=""></script>
     <script nomodule src="/_next/c.js"></script>`,
    { '_next/a.js': a, '_next/b.js': b, '_next/c.js': b },
  );
  expect(measurePage(dir, 'index.html')).toBe(gz(a));
});

test('counts a script referenced twice once', () => {
  const dir = fixture(
    `<script src="/_next/a.js"></script><script src="/_next/a.js"></script>`,
    { '_next/a.js': a },
  );
  expect(measurePage(dir, 'index.html')).toBe(gz(a));
});

test('resolves root-relative scripts under a base path', () => {
  const dir = fixture(`<script src="/site/_next/a.js"></script>`, {
    '_next/a.js': a,
  });
  expect(measurePage(dir, 'index.html')).toBe(gz(a));
});

test('fails when a referenced local script is missing', () => {
  const dir = fixture(`<script src="/_next/missing.js"></script>`, {});
  expect(() => measurePage(dir, 'index.html')).toThrow(
    'js budget: script not found: /_next/missing.js',
  );
});

function runBudget(dir: string, capBytes: number) {
  const config = join(dir, 'budget.json');
  writeFileSync(config, JSON.stringify({ capBytes, pages: ['index.html'] }));
  return spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      JS_BUDGET_OUT_DIR: dir,
      JS_BUDGET_CONFIG: config,
    },
  });
}

test('the budget script exits 1 when over the cap and 0 when under', () => {
  const dir = fixture(`<script src="/_next/a.js"></script>`, {
    '_next/a.js': a,
  });
  const size = gz(a);
  const over = runBudget(dir, size - 1);
  expect(over.status).toBe(1);
  expect(over.stdout).toContain('index.html');
  expect(runBudget(dir, size).status).toBe(0);
});

test('the budget script exits 1 with a fixed message on a missing script', () => {
  const dir = fixture(`<script src="/_next/gone.js"></script>`, {});
  const result = runBudget(dir, 100000);
  expect(result.status).toBe(1);
  expect(result.stderr.trim()).toBe(
    'js budget: script not found: /_next/gone.js',
  );
});

test('fails when a page has no countable scripts', () => {
  const dir = fixture(
    `<script>inline()</script><script src="https://example.com/x.js"></script>`,
    {},
  );
  expect(() => measurePage(dir, 'index.html')).toThrow(
    'js budget: no scripts found in index.html',
  );
});

test('the budget script exits 1 with a fixed message when a page has no scripts', () => {
  const dir = fixture(`<p>no scripts</p>`, {});
  const result = runBudget(dir, 100000);
  expect(result.status).toBe(1);
  expect(result.stderr.trim()).toBe(
    'js budget: no scripts found in index.html',
  );
});

test('the budget script exits 1 with a fixed message when no pages are configured', () => {
  const dir = fixture(`<script src="/_next/a.js"></script>`, {
    '_next/a.js': a,
  });
  const config = join(dir, 'budget.json');
  writeFileSync(config, JSON.stringify({ capBytes: 100000, pages: [] }));
  const result = spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: { ...process.env, JS_BUDGET_OUT_DIR: dir, JS_BUDGET_CONFIG: config },
  });
  expect(result.status).toBe(1);
  expect(result.stderr.trim()).toBe('js budget: no pages configured');
});
