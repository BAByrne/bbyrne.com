import { test, expect, type Page } from '@playwright/test';
import { hydrated } from './hydration';

const PAGES = ['/', '/work/cite-check-report/'];

// Resolves inside an idle callback, so the loader's own idle callback has had
// its chance to run. WebKit has no requestIdleCallback; there the loader waits
// 2s after load instead, so wait longer than that.
const idle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => resolve());
        } else {
          setTimeout(resolve, 2500);
        }
      }),
  );

test('no analytics request leaves a local build', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });
  });
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/googletagmanager\.com|google-analytics\.com/.test(request.url())) {
      requests.push(request.url());
    }
  });
  // The résumé click starts a download; stop it so nothing is saved.
  page.on('download', (download) => void download.cancel());

  for (const path of PAGES) {
    await page.goto(path);
    const copy = page.getByRole('button', { name: 'Copy email address' });
    await hydrated(copy);
    await page.keyboard.press('Shift');
    await copy.click();
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: /Résumé/ })
      .click();
    await idle(page);
    expect(
      await page.evaluate(
        () => (window as unknown as { dataLayer?: unknown }).dataLayer,
      ),
    ).toBeUndefined();
  }
  expect(requests).toEqual([]);
});
