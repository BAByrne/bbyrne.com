import { withBasePath } from '../../lib/base-path';

afterEach(() => {
  vi.unstubAllEnvs();
});

test('leaves a root-relative path alone when there is no base path', () => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '');
  expect(withBasePath('/brian-byrne-resume.pdf')).toBe(
    '/brian-byrne-resume.pdf',
  );
});

test('prefixes a root-relative path with the base path', () => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/bbyrne.com');
  expect(withBasePath('/brian-byrne-resume.pdf')).toBe(
    '/bbyrne.com/brian-byrne-resume.pdf',
  );
});

test.each([
  'https://github.com/BAByrne',
  '//cdn.example/x',
  '#main',
  'mailto:a@b.c',
])('returns %s unchanged', (href) => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/bbyrne.com');
  expect(withBasePath(href)).toBe(href);
});
