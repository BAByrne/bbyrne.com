import { test, expect, type Page } from '@playwright/test';
import { hydrated } from './hydration';

const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };
const SECTIONS = ['Work', 'Impact', 'About', 'Skills', 'Contact'];

const header = (page: Page) => page.getByRole('banner');
// The desktop nav comes first in the header, the mobile menu's nav second.
const desktopNav = (page: Page) => header(page).locator('nav').first();
const menuButton = (page: Page) =>
  page.getByRole('button', { name: 'Menu', includeHidden: true });
const themeToggle = (page: Page) =>
  page.getByRole('button', {
    name: 'Switch to dark theme',
    includeHidden: true,
  });
const resumeLink = (page: Page) =>
  header(page).getByRole('link', { name: 'Résumé', includeHidden: true });

async function menuNav(page: Page) {
  const id = await menuButton(page).getAttribute('aria-controls');
  return page.locator(`[id="${id}"]`);
}

async function openMenu(page: Page) {
  await hydrated(menuButton(page));
  await menuButton(page).click();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
}

const footer = (page: Page) => page.getByRole('contentinfo');

async function expectTouchTargets(page: Page, region = header(page)) {
  const targets = region.locator('a, button');
  const count = await targets.count();
  let visible = 0;
  for (let i = 0; i < count; i++) {
    const target = targets.nth(i);
    if (!(await target.isVisible())) continue;
    visible++;
    // Measured in the page: Playwright's boundingBox() in Firefox derives the
    // size from float32 screen coordinates, which can report a 44px control
    // as 43.99994px far from the left edge.
    const { box, name } = await target.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return {
        box: { width: rect.width, height: rect.height },
        name: node.getAttribute('aria-label') ?? node.textContent,
      };
    });
    expect(box.width, `${name} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${name} height`).toBeGreaterThanOrEqual(44);
  }
  return visible;
}

test('desktop: the nav and Résumé show, the menu button does not', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  for (const name of SECTIONS)
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(resumeLink(page)).toBeVisible();
  await expect(menuButton(page)).toBeHidden();
});

test('mobile: the menu opens, closes on Escape, and closes on a link', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  await expect(desktopNav(page)).toBeHidden();
  await expect(resumeLink(page)).toBeHidden();
  await expect(menuButton(page)).toBeVisible();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  const nav = await menuNav(page);
  const links = nav.getByRole('link', { includeHidden: true });
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) await expect(link).toBeHidden();

  await openMenu(page);
  await expect(nav.getByRole('link')).toHaveText(SECTIONS);
  for (const link of await links.all()) await expect(link).toBeVisible();

  // The click focused the button, so move focus into the menu first.
  await nav.getByRole('link', { name: 'Work' }).focus();
  await expect(menuButton(page)).not.toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(menuButton(page)).toBeFocused();
  for (const link of await links.all()) await expect(link).toBeHidden();

  await openMenu(page);
  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#contact$/);
});

// Native fragment navigation moves the sequential focus starting point to the
// target, so the next Tab lands in the footer rather than back in the header.
test('desktop: Enter on a section link moves keyboard focus there', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const contact = desktopNav(page).getByRole('link', { name: 'Contact' });
  await hydrated(contact);
  await contact.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await page.keyboard.press('Tab');
  await expect(footer(page).locator(':focus')).toHaveCount(1);
});

test('mobile: Enter on a menu link moves keyboard focus there', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  await openMenu(page);
  const nav = await menuNav(page);
  await nav.getByRole('link', { name: 'Contact' }).focus();
  await page.keyboard.press('Enter');
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#contact$/);
  await page.keyboard.press('Tab');
  await expect(footer(page).locator(':focus')).toHaveCount(1);
});

test('no horizontal scroll at 320px with the menu open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await openMenu(page);
  await footer(page).scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('every visible header control is at least 44×44 on mobile with the menu open', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  await openMenu(page);
  // Brand, toggle, menu button and the five menu links.
  expect(await expectTouchTargets(page)).toBe(8);
});

test('every visible header control is at least 44×44 on desktop', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  // Brand, five nav links, toggle and Résumé.
  expect(await expectTouchTargets(page)).toBe(8);
});

test('every visible footer control is at least 44×44 on mobile', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  // Email link, copy button, Résumé, LinkedIn, GitHub and the credit link.
  expect(await expectTouchTargets(page, footer(page))).toBe(6);
});

test('every visible footer control is at least 44×44 on desktop', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  expect(await expectTouchTargets(page, footer(page))).toBe(6);
});

const copyButton = (page: Page) =>
  footer(page).getByRole('button', { name: 'Copy email address' });
const copiedText = (page: Page) =>
  footer(page).getByText('Copied', { exact: true });

test('the footer copy button shows Copied, announces it and clears it', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await hydrated(copyButton(page));
  await copyButton(page).click();
  await expect(copiedText(page)).toBeVisible();
  await expect(footer(page).getByRole('status')).toHaveText(
    'Email address copied',
  );
  await page.waitForTimeout(2500);
  await expect(copiedText(page)).toBeHidden();
});

test('the footer copy button puts the address on the clipboard', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Only Chromium accepts the clipboard permission names that reading needs.',
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await hydrated(copyButton(page));
  await copyButton(page).click();
  await expect(copiedText(page)).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'me@bbyrne.com',
  );
});

test('the footer GitHub button is named for the breakpoint', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  await expect(
    footer(page).getByRole('link', { name: 'GitHub', exact: true }),
  ).toBeVisible();
  await expect(
    footer(page).getByRole('link', { name: 'Résumé', exact: true }),
  ).toBeVisible();
  await page.setViewportSize(DESKTOP);
  await expect(
    footer(page).getByRole('link', { name: 'GitHub · BAByrne', exact: true }),
  ).toBeVisible();
  await expect(
    footer(page).getByRole('link', { name: 'Résumé (PDF)', exact: true }),
  ).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the menu links are a plain visible list with no dead buttons', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/');
    const nav = header(page).locator('nav').nth(1);
    await expect(nav.getByRole('link')).toHaveText(SECTIONS);
    for (const link of await nav.getByRole('link').all())
      await expect(link).toBeVisible();
    await expect(menuButton(page)).toBeHidden();
    await expect(themeToggle(page)).toBeHidden();
  });

  test('the footer email link shows and the copy button does not', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/');
    await expect(
      footer(page).getByRole('link', { name: 'me@bbyrne.com' }),
    ).toBeVisible();
    await expect(
      footer(page).getByRole('button', {
        name: 'Copy email address',
        includeHidden: true,
      }),
    ).toBeHidden();
  });

  test('desktop has no dead theme toggle', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/');
    await expect(themeToggle(page)).toBeHidden();
  });
});

test('the header Résumé link downloads the PDF', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const link = resumeLink(page);
  const href = (await link.getAttribute('href'))!;
  expect(href).toMatch(/\/brian-byrne-resume\.pdf$/);
  await expect(link).toHaveAttribute('download');
  const response = await page.request.get(href);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
});
