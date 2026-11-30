// @ts-check
// Fails the build when an exported page or stylesheet points at a root-relative
// URL that is missing the base path or does not resolve to a file in out/.
// Usage: node scripts/check-links.mjs [basePath]   (reads out/)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * @param {string} dir
 * @returns {string[]} file paths relative to dir, with forward slashes
 */
function listFiles(dir) {
  /** @type {string[]} */
  const files = [];
  /** @param {string} current */
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else files.push(relative(dir, path).split(sep).join('/'));
    }
  };
  walk(dir);
  return files;
}

/**
 * Root-relative URLs referenced by an HTML page: href, src and every srcset
 * candidate in a tag.
 * @param {string} html
 * @returns {string[]}
 */
function htmlUrls(html) {
  /** @type {string[]} */
  const urls = [];
  const attribute =
    /\b(href|src|srcset|imagesrcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const tag of html.match(/<[a-z][^>]*>/gi) ?? []) {
    for (const match of tag.matchAll(attribute)) {
      const name = (match[1] ?? '').toLowerCase();
      const value = (match[2] ?? match[3] ?? match[4] ?? '').trim();
      if (name.endsWith('srcset')) {
        for (const candidate of value.split(',')) {
          const url = candidate.trim().split(/\s+/)[0];
          if (url) urls.push(url);
        }
      } else {
        urls.push(value);
      }
    }
  }
  return urls;
}

/**
 * @param {string} css
 * @returns {string[]}
 */
function cssUrls(css) {
  return [
    ...css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/gi),
  ].map((match) => (match[1] ?? match[2] ?? match[3] ?? '').trim());
}

/**
 * @param {string} root absolute path of the output folder
 * @param {string} path URL path with the base path removed, starting with '/'
 */
function resolves(root, path) {
  const target = resolve(root, '.' + decodeURI(path));
  if (target !== root && !target.startsWith(root + sep)) return false;
  if (!existsSync(target)) return false;
  return statSync(target).isFile() || existsSync(join(target, 'index.html'));
}

/**
 * Every root-relative URL in the exported pages and stylesheets that lacks the
 * base path or points at a file that is not in outDir. Absolute,
 * protocol-relative, fragment-only and relative URLs are ignored.
 * @param {string} outDir
 * @param {string} basePath e.g. '/bbyrne.com', or '' for none
 * @returns {{ page: string, url: string, reason: 'missing base path' | 'not found' }[]}
 */
export function findLinkProblems(outDir, basePath) {
  const root = resolve(outDir);
  /** @type {{ page: string, url: string, reason: 'missing base path' | 'not found' }[]} */
  const problems = [];
  for (const page of listFiles(root)) {
    const isHtml = page.endsWith('.html');
    if (!isHtml && !page.endsWith('.css')) continue;
    const text = readFileSync(join(root, page), 'utf8');
    for (const url of isHtml ? htmlUrls(text) : cssUrls(text)) {
      if (!url.startsWith('/') || url.startsWith('//')) continue;
      const path = url.split(/[?#]/)[0] ?? '';
      let local = path;
      if (basePath) {
        if (path !== basePath && !path.startsWith(basePath + '/')) {
          problems.push({ page, url, reason: 'missing base path' });
          continue;
        }
        local = path.slice(basePath.length) || '/';
      }
      if (!resolves(root, local))
        problems.push({ page, url, reason: 'not found' });
    }
  }
  return problems;
}

function main() {
  const basePath = (process.argv[2] ?? '').replace(/\/+$/, '');
  try {
    if (!listFiles('out').some((file) => file.endsWith('.html'))) {
      console.error('check links: no pages found');
      return 1;
    }
    const problems = findLinkProblems('out', basePath);
    for (const { page, url, reason } of problems) {
      console.error(`check links: ${page}: ${url} (${reason})`);
    }
    return problems.length === 0 ? 0 : 1;
  } catch {
    console.error('check links: cannot read the build output');
    return 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
