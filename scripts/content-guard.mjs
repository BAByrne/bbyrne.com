// @ts-check
// Stops private material being committed. Rules live outside the repo; the
// file named by CONTENT_GUARD_RULES holds { "patterns": [], "sha256": [] }.
// Hits name a pattern by number, never by value, so output cannot leak it.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * @typedef {{ path: string, bytes: Buffer }} GuardFile
 * @typedef {{ patterns: string[], sha256: string[] }} GuardRules
 * @typedef {{ path: string, reason: string }} GuardHit
 */

/**
 * @param {string} text
 * @param {string[]} patterns
 * @returns {number} zero-based index of the first matching pattern, or -1
 */
function findPattern(text, patterns) {
  const lower = text.toLowerCase();
  return patterns.findIndex((p) => p !== '' && lower.includes(p.toLowerCase()));
}

/**
 * @param {GuardFile[]} files
 * @param {GuardRules} rules
 * @returns {GuardHit[]}
 */
export function checkContent(files, rules) {
  const { patterns } = rules;
  const hashes = new Set(rules.sha256.map((h) => h.toLowerCase()));
  /** @type {GuardHit[]} */
  const hits = [];

  for (const { path, bytes } of files) {
    if (hashes.has(createHash('sha256').update(bytes).digest('hex'))) {
      hits.push({ path, reason: 'is a private file' });
      continue;
    }
    const pathIndex = findPattern(path, patterns);
    if (pathIndex !== -1) {
      hits.push({
        path,
        reason: `path matches private pattern #${pathIndex + 1}`,
      });
      continue;
    }
    // Binary content (any NUL byte) is only checked by hash. Text is matched
    // as UTF-8, so a pattern encoded as UTF-16 is not detected.
    if (bytes.includes(0)) continue;
    const index = findPattern(bytes.toString('utf8'), patterns);
    if (index !== -1) {
      hits.push({ path, reason: `matches private pattern #${index + 1}` });
    }
  }
  return hits;
}

/**
 * @param {unknown} value
 * @returns {value is GuardRules}
 */
function isRules(value) {
  const isStrings = (/** @type {unknown} */ list) =>
    Array.isArray(list) && list.every((item) => typeof item === 'string');
  return (
    typeof value === 'object' &&
    value !== null &&
    isStrings(/** @type {any} */ (value).patterns) &&
    isStrings(/** @type {any} */ (value).sha256)
  );
}

/**
 * Reads the rules file. Returns null for any failure so that no error text,
 * which could echo file content, is ever printed.
 * @param {string} rulesPath
 * @returns {GuardRules | null}
 */
function loadRules(rulesPath) {
  try {
    const rules = JSON.parse(readFileSync(rulesPath, 'utf8'));
    return isRules(rules) ? rules : null;
  } catch {
    return null;
  }
}

/**
 * Reads staged files from the git index. Fails closed: a staged entry that
 * cannot be read stops the commit, naming only its path.
 * @returns {GuardFile[] | { unreadable: string } | { noIndex: true }}
 */
function readStagedFiles() {
  /** @type {string[]} */
  let names;
  try {
    names = execFileSync(
      'git',
      ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
      .split('\0')
      .filter(Boolean);
  } catch {
    return { noIndex: true };
  }
  /** @type {GuardFile[]} */
  const files = [];
  for (const path of names) {
    try {
      files.push({
        path,
        bytes: execFileSync('git', ['show', `:${path}`], {
          maxBuffer: 256 * 1024 * 1024,
          stdio: ['ignore', 'pipe', 'ignore'],
        }),
      });
    } catch {
      return { unreadable: path };
    }
  }
  return files;
}

/**
 * Checks a commit message file. Prints only the pattern number.
 * @param {GuardRules} rules
 * @param {string} messagePath
 * @returns {number}
 */
function checkMessageFile(rules, messagePath) {
  /** @type {string} */
  let text;
  try {
    text = readFileSync(messagePath, 'utf8');
  } catch {
    console.error('content guard: cannot read the commit message');
    return 1;
  }
  const index = findPattern(text, rules.patterns);
  if (index === -1) return 0;
  console.error(
    `content guard: commit message matches private pattern #${index + 1}`,
  );
  return 1;
}

/** @param {string[]} args */
function main(args) {
  const rulesPath = process.env.CONTENT_GUARD_RULES;
  if (!rulesPath || !existsSync(rulesPath)) {
    console.log('content guard: no rules file, skipping');
    return 0;
  }
  const rules = loadRules(rulesPath);
  if (!rules) {
    console.error('content guard: rules file is invalid');
    return 1;
  }
  const messageFlag = args.indexOf('--message');
  if (messageFlag !== -1) {
    return checkMessageFile(rules, args[messageFlag + 1] ?? '');
  }
  const files = readStagedFiles();
  if ('noIndex' in files) {
    console.error('content guard: cannot read the git index');
    return 1;
  }
  if ('unreadable' in files) {
    console.error(
      `content guard: cannot read ${files.unreadable} from the index`,
    );
    return 1;
  }
  const hits = checkContent(files, rules);
  for (const { path, reason } of hits) {
    console.error(`content guard: ${path} ${reason}`);
  }
  return hits.length > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
