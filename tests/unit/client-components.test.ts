import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

// Every file here is shipped to the browser as JavaScript. Later stages add a
// file to this list only with a stated reason.
const ALLOWED_CLIENT_COMPONENTS: string[] = [
  // Highlights the section in view.
  'components/CaseStudyNav.tsx',
  // Copies the email address and announces the result.
  'components/EmailButton.tsx',
  // Opens and closes the mobile nav, and closes it on Escape.
  'components/MobileMenu.tsx',
  // Switches the theme and remembers the visitor's choice.
  'components/ThemeToggle.tsx',
];

const root = process.cwd();

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

// True when the first statement of the file is the 'use client' directive.
// Leading comments, whitespace and other directives may precede it.
function startsWithUseClient(source: string): boolean {
  let rest = source.replace(/^\uFEFF/, '');
  for (;;) {
    rest = rest.trimStart();
    if (rest.startsWith('//')) {
      rest = rest.replace(/^\/\/[^\n]*/, '');
    } else if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/');
      if (end === -1) return false;
      rest = rest.slice(end + 2);
    } else {
      const match = /^(['"])([^'"\n]*)\1\s*;?/.exec(rest);
      if (!match) return false;
      if (match[2] === 'use client') return true;
      rest = rest.slice(match[0].length);
    }
  }
}

function findClientComponents(dirs: string[]): string[] {
  return dirs
    .map((dir) => join(root, dir))
    .filter((dir) => existsSync(dir))
    .flatMap(sourceFiles)
    .filter((file) => startsWithUseClient(readFileSync(file, 'utf8')))
    .map((file) => relative(root, file).split('\\').join('/'))
    .sort();
}

test('only allowlisted files are client components', () => {
  expect(findClientComponents(['app', 'components'])).toEqual(
    ALLOWED_CLIENT_COMPONENTS,
  );
});

test('the detector recognises the directive in its usual forms', () => {
  expect(startsWithUseClient(`'use client';\nexport {}`)).toBe(true);
  expect(startsWithUseClient(`"use client"\nexport {}`)).toBe(true);
  expect(startsWithUseClient(`// note\n/* x */\n'use client';`)).toBe(true);
  expect(startsWithUseClient(`import x from 'y';\n'use client';`)).toBe(false);
  expect(startsWithUseClient(`export const a = 1;`)).toBe(false);
});
