import { createHash } from 'node:crypto';
import { checkContent } from '../../scripts/content-guard.mjs';

const file = (path: string, text: string) => ({
  path,
  bytes: Buffer.from(text),
});

test('flags a file containing a private pattern, case-insensitively', () => {
  const hits = checkContent([file('content/a.ts', 'about Secret Thing here')], {
    patterns: ['secret thing'],
    sha256: [],
  });
  expect(hits).toEqual([
    { path: 'content/a.ts', reason: 'matches private pattern #1' },
  ]);
});

test('flags a file whose hash is on the private list', () => {
  const f = file('public/x.webp', 'binary');
  const sha = createHash('sha256').update(f.bytes).digest('hex');
  expect(checkContent([f], { patterns: [], sha256: [sha] })).toEqual([
    { path: 'public/x.webp', reason: 'is a private file' },
  ]);
});

test('passes clean files', () => {
  expect(
    checkContent([file('a.ts', 'hello')], { patterns: ['secret'], sha256: [] }),
  ).toEqual([]);
});
