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

const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

test('names the matching pattern by its position in the list', () => {
  const hits = checkContent([file('a.ts', 'has third thing')], {
    patterns: ['first thing', 'second thing', 'third thing'],
    sha256: [],
  });
  expect(hits).toEqual([
    { path: 'a.ts', reason: 'matches private pattern #3' },
  ]);
});

test('a hash match wins over a text match and yields one hit', () => {
  const f = file('a.ts', 'about secret thing');
  expect(
    checkContent([f], { patterns: ['secret thing'], sha256: [sha(f.bytes)] }),
  ).toEqual([{ path: 'a.ts', reason: 'is a private file' }]);
});

test('ignores empty patterns', () => {
  expect(
    checkContent([file('a.ts', 'anything')], { patterns: [''], sha256: [] }),
  ).toEqual([]);
});

test('matches hashes written in upper case', () => {
  const f = file('x.webp', 'binary');
  expect(
    checkContent([f], { patterns: [], sha256: [sha(f.bytes).toUpperCase()] }),
  ).toEqual([{ path: 'x.webp', reason: 'is a private file' }]);
});

test('skips the text pass for binary content but still checks its hash', () => {
  const bytes = Buffer.concat([
    Buffer.from('secret thing'),
    Buffer.from([0]),
    Buffer.from('tail'),
  ]);
  const f = { path: 'x.bin', bytes };
  expect(checkContent([f], { patterns: ['secret thing'], sha256: [] })).toEqual(
    [],
  );
  expect(checkContent([f], { patterns: [], sha256: [sha(bytes)] })).toEqual([
    { path: 'x.bin', reason: 'is a private file' },
  ]);
});

test('flags a file whose path contains a private pattern, case-insensitively', () => {
  const hits = checkContent([file('docs/Secret-Thing/notes.md', 'clean')], {
    patterns: ['unrelated', 'secret-thing'],
    sha256: [],
  });
  expect(hits).toEqual([
    {
      path: 'docs/Secret-Thing/notes.md',
      reason: 'path matches private pattern #2',
    },
  ]);
});

test('checks the path of a binary file too', () => {
  const hits = checkContent(
    [{ path: 'img/secret-thing.png', bytes: Buffer.from([0, 1, 2]) }],
    { patterns: ['secret-thing'], sha256: [] },
  );
  expect(hits).toEqual([
    { path: 'img/secret-thing.png', reason: 'path matches private pattern #1' },
  ]);
});
