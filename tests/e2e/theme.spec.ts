import { test, expect } from '@playwright/test';
import { hydrated } from './hydration';

const html = (page: import('@playwright/test').Page) => page.locator('html');
const toggle = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: /^Switch to (dark|light) theme$/ });

test('OS dark, nothing stored: the page is dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
});

test('OS dark, nothing stored: the toggle offers the light theme', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(toggle(page)).toHaveAccessibleName('Switch to light theme');
});

test('OS light, nothing stored: the page is light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
  await expect(html(page)).toHaveClass(/(^|\s)js(\s|$)/);
});

test('a chosen theme persists over the OS', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await hydrated(toggle(page));
  await toggle(page).click();
  await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(
    'light',
  );
  await page.reload();
  await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
});

// Only the mounted toggle listens for OS changes. The mount effect applies the
// OS theme once, so the second change can only come from a live listener.
test('follows the OS while nothing is stored', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await hydrated(toggle(page));
  // hydrated() does not wait for the passive effect that attaches the OS
  // listener. React runs passive effects by the end of the frame after the
  // commit, so wait for the next animation frame and then a macrotask.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => setTimeout(resolve, 0)),
      ),
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
});

test('stops following the OS once a theme is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await hydrated(toggle(page));
  await toggle(page).click();
  await page.emulateMedia({ colorScheme: 'light' });
  // emulateMedia resolves before the change event fires, so an assertion
  // straight after it would pass before the app's listener had run. Wait for
  // a change event of our own instead. Media query lists are notified in the
  // order they were created, so the app's listener has run by the time ours
  // does. Only the change to dark resolves it.
  await page.evaluate(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    (window as unknown as { osDark: Promise<void> }).osDark = new Promise(
      (resolve) =>
        query.addEventListener('change', (event) => {
          if (event.matches) resolve();
        }),
    );
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(
    () => (window as unknown as { osDark: Promise<void> }).osDark,
  );
  await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
});

test('the toggle shows the moon in light and the sun in dark', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  // The moon icon is rendered first, the sun second.
  const moon = toggle(page).locator('span').nth(0);
  const sun = toggle(page).locator('span').nth(1);
  await expect(moon).toBeVisible();
  await expect(sun).toBeHidden();
  await hydrated(toggle(page));
  await toggle(page).click();
  await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
  await expect(sun).toBeVisible();
  await expect(moon).toBeHidden();
});

test('the head script applies a stored theme before any bundle runs', async ({
  page,
}) => {
  await page.route('**/_next/static/**/*.js', (route) => route.abort());
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/');
  await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
  expect(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe('rgb(13, 14, 17)');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' });

  test('the page is light and readable', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Senior front-end',
    );
  });
});
