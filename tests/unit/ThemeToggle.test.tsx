import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeToggle } from '../../components/ThemeToggle';

const html = document.documentElement;

// A controllable (prefers-color-scheme: dark) query. jsdom has no matchMedia.
let osDark = false;
let listeners: Array<(event: { matches: boolean }) => void> = [];

function setOsDark(matches: boolean) {
  osDark = matches;
  listeners.forEach((listener) => listener({ matches }));
}

beforeEach(() => {
  html.className = '';
  localStorage.clear();
  osDark = false;
  listeners = [];
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => ({
      get matches() {
        return osDark;
      },
      addEventListener: (_: string, listener: (typeof listeners)[number]) =>
        listeners.push(listener),
      removeEventListener: (_: string, listener: (typeof listeners)[number]) =>
        (listeners = listeners.filter((l) => l !== listener)),
    }),
  });
});

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
  vi.restoreAllMocks();
});

test('a click switches the theme, stores it, and renames the button', async () => {
  render(<ThemeToggle />);
  const button = screen.getByRole('button', { name: 'Switch to dark theme' });
  expect(button).toHaveAttribute('type', 'button');

  await act(async () => fireEvent.click(button));
  expect(html).toHaveClass('dark');
  expect(localStorage.getItem('theme')).toBe('dark');
  expect(button).toHaveAccessibleName('Switch to light theme');

  await act(async () => fireEvent.click(button));
  expect(html).not.toHaveClass('dark');
  expect(localStorage.getItem('theme')).toBe('light');
  expect(button).toHaveAccessibleName('Switch to dark theme');
});

test('a click still switches the theme when storage throws', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota');
  });
  render(<ThemeToggle />);
  const button = screen.getByRole('button', { name: 'Switch to dark theme' });

  await act(async () => fireEvent.click(button));
  expect(html).toHaveClass('dark');
  expect(button).toHaveAccessibleName('Switch to light theme');
});

test('the label follows a dark class added by something else', async () => {
  render(<ThemeToggle />);
  const button = screen.getByRole('button', { name: 'Switch to dark theme' });

  await act(async () => html.classList.add('dark'));
  expect(button).toHaveAccessibleName('Switch to light theme');
});

test('re-applies the js class and the stored theme on mount', () => {
  localStorage.setItem('theme', 'dark');
  render(<ThemeToggle />);
  expect(html).toHaveClass('js');
  expect(html).toHaveClass('dark');
});

test('follows the OS until a theme is chosen, and stops after unmount', async () => {
  const { unmount } = render(<ThemeToggle />);
  const button = screen.getByRole('button', { name: 'Switch to dark theme' });

  await act(async () => setOsDark(true));
  expect(html).toHaveClass('dark');
  expect(button).toHaveAccessibleName('Switch to light theme');

  await act(async () => fireEvent.click(button));
  expect(localStorage.getItem('theme')).toBe('light');
  await act(async () => setOsDark(false));
  await act(async () => setOsDark(true));
  expect(html).not.toHaveClass('dark');

  unmount();
  expect(listeners).toHaveLength(0);
});
