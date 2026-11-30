import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { hydrated } from './hydration';

// Later stages extend this list as pages are added.
const PAGES = ['/', '/404.html', '/work/cite-check-report/'];

const DARK_CLASS = /(^|\s)dark(\s|$)/;
const JS_CLASS = /(^|\s)js(\s|$)/;
const SCHEMES = ['light', 'dark'] as const;
type ColorScheme = (typeof SCHEMES)[number];

// Reach the theme the way a visitor does, and fail if the head script never
// ran: without the js class the light case would pass on the no-JS fallback.
async function visit(page: Page, path: string, colorScheme: ColorScheme) {
  await page.emulateMedia({ colorScheme });
  await page.goto(path);
  const html = page.locator('html');
  await expect(html).toHaveClass(JS_CLASS);
  if (colorScheme === 'dark') await expect(html).toHaveClass(DARK_CLASS);
  else await expect(html).not.toHaveClass(DARK_CLASS);
  // axe computes contrast through opacity, so let the hero's entrance
  // animation finish before it runs.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
}

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
}

for (const path of PAGES) {
  for (const colorScheme of SCHEMES) {
    test(`axe: ${path} in ${colorScheme}`, async ({ page }) => {
      await visit(page, path, colorScheme);
      await expectNoViolations(page);
    });
  }
}

for (const colorScheme of SCHEMES) {
  test(`axe: / at 390px with the menu open in ${colorScheme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, '/', colorScheme);
    const menu = page.getByRole('button', { name: 'Menu' });
    await hydrated(menu);
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expectNoViolations(page);
  });
}

for (const colorScheme of SCHEMES) {
  test(`axe: /work/cite-check-report/ at 390px in ${colorScheme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, '/work/cite-check-report/', colorScheme);
    await expectNoViolations(page);
  });
}
