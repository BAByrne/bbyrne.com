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
 * @param {GuardFile[]} files
 * @param {GuardRules} rules
 * @returns {GuardHit[]}
 */
export function checkContent(files, rules) {
  const patterns = rules.patterns.map((p) => p.toLowerCase());
  const hashes = new Set(rules.sha256.map((h) => h.toLowerCase()));
  /** @type {GuardHit[]} */
  const hits = [];

  for (const { path, bytes } of files) {
    if (hashes.has(createHash('sha256').update(bytes).digest('hex'))) {
      hits.push({ path, reason: 'is a private file' });
      continue;
    }
    const text = bytes.toString('utf8').toLowerCase();
    const index = patterns.findIndex((p) => p !== '' && text.includes(p));
    if (index !== -1) {
      hits.push({ path, reason: `matches private pattern #${index + 1}` });
    }
  }
  return hits;
}

/** @returns {GuardFile[]} staged files, read from the git index */
function readStagedFiles() {
  const names = execFileSync(
    'git',
    ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
  return names.map((path) => ({
    path,
    bytes: execFileSync('git', ['show', `:${path}`], {
      maxBuffer: 256 * 1024 * 1024,
    }),
  }));
}

function main() {
  const rulesPath = process.env.CONTENT_GUARD_RULES;
  if (!rulesPath || !existsSync(rulesPath)) {
    console.log('content guard: no rules file, skipping');
    return 0;
  }
  /** @type {GuardRules} */
  const rules = JSON.parse(readFileSync(rulesPath, 'utf8'));
  const hits = checkContent(readStagedFiles(), rules);
  for (const { path, reason } of hits) {
    console.error(`content guard: ${path} ${reason}`);
  }
  return hits.length > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
