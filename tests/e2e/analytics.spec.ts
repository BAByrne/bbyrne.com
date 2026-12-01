import { test, expect } from '@playwright/test';
import { hydrated } from './hydration';

const PAGES = ['/', '/work/cite-check-report/'];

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
    expect(
      await page.evaluate(
        () => (window as unknown as { dataLayer?: unknown }).dataLayer,
      ),
    ).toBeUndefined();
  }
  expect(requests).toEqual([]);
});

test('on a site host the tag waits for the first interaction', async ({
  page,
}) => {
  // Serve the site host from the local export, so the loader sees a listed host.
  await page.route('https://bbyrne.com/**', async (route) => {
    const { pathname, search } = new URL(route.request().url());
    const response = await route.fetch({
      url: 'http://localhost:4173' + pathname + search,
    });
    await route.fulfill({ response });
  });
  const tagRequests: string[] = [];
  const hitRequests: string[] = [];
  await page.route('**googletagmanager.com/**', async (route) => {
    tagRequests.push(route.request().url());
    await route.fulfill({
      contentType: 'application/javascript',
      body: '',
    });
  });
  await page.route('**google-analytics.com/**', async (route) => {
    hitRequests.push(route.request().url());
    await route.abort();
  });
  const scripts = () =>
    page.locator('script[src*="googletagmanager.com"]').count();

  for (const path of PAGES) {
    tagRequests.length = 0;
    await page.goto('https://bbyrne.com' + path, { waitUntil: 'load' });
    // The loader once fired from an idle callback, or 2s after load where
    // there is none. Wait past that window so a regression to loading on its
    // own shows up here, instead of the check passing because it was early.
    await page.waitForTimeout(3000);
    expect(tagRequests).toEqual([]);
    expect(await scripts()).toBe(0);
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { dataLayer: unknown[][] }).dataLayer[0]![0],
      ),
    ).toBe('js');

    await page.mouse.wheel(0, 200);
    await expect.poll(() => tagRequests.length).toBe(1);
    expect(await scripts()).toBe(1);

    await page.keyboard.press('Shift');
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(500);
    expect(tagRequests).toHaveLength(1);
    expect(await scripts()).toBe(1);
  }
  expect(hitRequests).toEqual([]);
});
