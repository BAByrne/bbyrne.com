import { test, expect } from '@playwright/test';

test('home renders the placeholder', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(
    'Brian Byrne — Senior front-end & full-stack engineer',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Brian Byrne',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('content is still readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Brian Byrne',
    );
  });
});
