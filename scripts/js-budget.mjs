// @ts-check
// Fails the build when the JavaScript a page loads grows past a cap. Sizes are
// gzip bytes of every same-origin <script src> in the exported HTML.
// Env overrides, used by tests: JS_BUDGET_OUT_DIR (default out) and
// JS_BUDGET_CONFIG (default budget.json).
import { existsSync, readFileSync } from 'node:fs';
import { join, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

/**
 * @param {string} outDir
 * @param {string} htmlPath path relative to outDir, e.g. 'index.html'
 * @param {string} src a script URL taken from the HTML
 * @returns {string | null} absolute file path, or null for a foreign script
 */
function resolveScript(outDir, htmlPath, src) {
  const url = src.trim().split(/[?#]/)[0] ?? '';
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return null;
  const root = resolve(outDir);
  if (url.startsWith('/')) {
    // Root-relative. A base path prefix is not part of the folder layout, so
    // drop leading segments until the file is found.
    const segments = url.split('/').filter(Boolean);
    for (let i = 0; i < segments.length; i++) {
      const file = resolve(root, ...segments.slice(i));
      if (isInside(root, file) && existsSync(file)) return file;
    }
  } else {
    const file = resolve(root, posix.dirname(htmlPath), url);
    if (isInside(root, file) && existsSync(file)) return file;
  }
  throw new Error(`js budget: script not found: ${src}`);
}

/**
 * @param {string} root
 * @param {string} file
 */
function isInside(root, file) {
  return file.startsWith(root + sep);
}

/**
 * Total gzip bytes of every same-origin script the page loads in a modern
 * browser (nomodule scripts excluded). Each distinct file counts once. A
 * referenced local script that is missing throws.
 * @param {string} outDir
 * @param {string} htmlPath
 * @returns {number}
 */
export function measurePage(outDir, htmlPath) {
  const html = readFileSync(join(outDir, htmlPath), 'utf8');
  /** @type {Set<string>} */
  const files = new Set();
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) {
    if (/\bnomodule\b/i.test(tag)) continue;
    const match = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(tag);
    const src = match && (match[1] ?? match[2] ?? match[3]);
    if (!src) continue;
    const file = resolveScript(outDir, htmlPath, src);
    if (file) files.add(file);
  }
  if (files.size === 0) {
    throw new Error(`js budget: no scripts found in ${htmlPath}`);
  }
  let total = 0;
  for (const file of files) total += gzipSync(readFileSync(file)).length;
  return total;
}

/**
 * @param {Record<string, number>} sizes bytes by page
 * @param {number} capBytes
 * @returns {{ page: string, bytes: number, over: boolean }[]}
 */
export function checkBudget(sizes, capBytes) {
  return Object.entries(sizes).map(([page, bytes]) => ({
    page,
    bytes,
    over: bytes > capBytes,
  }));
}

/** @param {number} bytes */
const kb = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;

function main() {
  const outDir = process.env.JS_BUDGET_OUT_DIR || 'out';
  const configPath = process.env.JS_BUDGET_CONFIG || 'budget.json';
  try {
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    const pages = config?.pages ?? [];
    if (
      typeof config?.capBytes !== 'number' ||
      !Array.isArray(pages) ||
      !pages.every((/** @type {unknown} */ p) => typeof p === 'string')
    ) {
      console.error('js budget: budget config is invalid');
      return 1;
    }
    if (pages.length === 0) {
      console.error('js budget: no pages configured');
      return 1;
    }
    /** @type {Record<string, number>} */
    const sizes = {};
    for (const page of pages) sizes[page] = measurePage(outDir, page);
    const results = checkBudget(sizes, config.capBytes);
    for (const { page, bytes, over } of results) {
      console.log(
        `${page}  ${kb(bytes)} / ${kb(config.capBytes)}${over ? '  OVER' : ''}`,
      );
    }
    return results.some((r) => r.over) ? 1 : 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    console.error(
      message.startsWith('js budget:')
        ? message
        : 'js budget: cannot read the build output or config',
    );
    return 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
