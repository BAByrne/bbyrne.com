import { THEME_SCRIPT } from '../../lib/theme-script';

type Os = 'light' | 'dark' | 'none';

function stubOs(os: Os) {
  if (os === 'none') return;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' && os === 'dark',
    }),
  });
}

function run() {
  new Function(THEME_SCRIPT)();
}

const html = document.documentElement;

beforeEach(() => {
  html.className = '';
  localStorage.clear();
});

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
  vi.restoreAllMocks();
});

test.each([
  { stored: 'dark', os: 'light', dark: true },
  { stored: 'light', os: 'dark', dark: false },
  { stored: null, os: 'dark', dark: true },
  { stored: null, os: 'light', dark: false },
  { stored: 'purple', os: 'dark', dark: true },
] as const)(
  'stored $stored with OS $os: dark is $dark',
  ({ stored, os, dark }) => {
    if (stored) localStorage.setItem('theme', stored);
    stubOs(os);
    run();
    expect(html.classList.contains('dark')).toBe(dark);
    expect(html).toHaveClass('js');
  },
);

test('falls back to the OS when localStorage throws', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  stubOs('dark');
  expect(run).not.toThrow();
  expect(html).toHaveClass('dark');
  expect(html).toHaveClass('js');
});

test('stays light without matchMedia', () => {
  stubOs('none');
  expect(window.matchMedia).toBeUndefined();
  expect(run).not.toThrow();
  expect(html).not.toHaveClass('dark');
  expect(html).toHaveClass('js');
});
