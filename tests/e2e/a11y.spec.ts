import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Later stages extend this list as pages are added.
const PAGES = ['/', '/404.html'];

const DARK_CLASS = /(^|\s)dark(\s|$)/;

for (const path of PAGES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`axe: ${path} in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      // Reach the theme the way a visitor does, and fail if it never applied.
      const html = page.locator('html');
      if (colorScheme === 'dark') await expect(html).toHaveClass(DARK_CLASS);
      else await expect(html).not.toHaveClass(DARK_CLASS);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}
