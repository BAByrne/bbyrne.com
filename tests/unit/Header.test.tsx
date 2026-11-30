import { render, screen, within } from '@testing-library/react';
import { Header } from '../../components/Header';
import { site } from '../../content/site';

// ThemeToggle follows the OS through matchMedia, which jsdom lacks.
beforeEach(() => {
  document.documentElement.className = '';
  localStorage.clear();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  });
});

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
});

test('the banner holds a home link named after the site, with a hidden mark', () => {
  render(<Header />);
  const banner = screen.getByRole('banner');
  const home = within(banner).getByRole('link', { name: 'Brian Byrne' });
  expect(home).toHaveAttribute('href', '/');
  const mark = within(home).getByText('BB');
  expect(mark).toHaveAttribute('aria-hidden', 'true');
});

test('the desktop nav lists the five sections in order', () => {
  render(<Header />);
  const nav = screen.getAllByRole('navigation', { name: 'Primary' })[0]!;
  const links = within(nav).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual([
    'Work',
    'Impact',
    'About',
    'Skills',
    'Contact',
  ]);
  expect(links.map((link) => link.getAttribute('href'))).toEqual(
    site.nav.map((item) => item.href),
  );
  expect(site.nav.map((item) => item.href)).toEqual([
    '/#work',
    '/#impact',
    '/#about',
    '/#skills',
    '/#contact',
  ]);
});

test('the Résumé link downloads the PDF', () => {
  render(<Header />);
  const resume = screen.getByRole('link', { name: 'Résumé' });
  expect(resume).toHaveAttribute('href', '/brian-byrne-resume.pdf');
  expect(resume).toHaveAttribute('download');
});

test('the theme toggle and the menu button are present', () => {
  render(<Header />);
  expect(
    screen.getByRole('button', { name: 'Switch to dark theme' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
});

test('the Résumé link reports a download from the header', () => {
  render(<Header />);
  const link = screen.getAllByRole('link', { name: site.resume.label })[0]!;
  expect(link).toHaveAttribute('data-analytics', 'resume_download');
  expect(link).toHaveAttribute('data-analytics-placement', 'header');
});
