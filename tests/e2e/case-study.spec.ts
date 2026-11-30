import { test, expect, type Page } from '@playwright/test';
import { expectTouchTargets } from './touch-targets';

const PATH = '/work/cite-check-report/';
const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };

const intro = (page: Page) => page.locator('#top');
// Kicker, h1, lede and meta row: the intro's children after the back link.
const introItems = (page: Page) => page.locator('#top > :not(a)');
const nav = (page: Page) =>
  page.getByRole('navigation', { name: 'On this page' });
const prose = (page: Page) => page.locator('#context').locator('..');
const backCard = (page: Page) => page.getByRole('navigation', { name: 'More' });

async function fontsReady(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

test('the intro items rise in a 80ms stagger', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(PATH);
  const items = introItems(page);
  await expect(items).toHaveCount(4);
  const animations = await items.evaluateAll((nodes) =>
    nodes.map((node) => {
      const running = node.getAnimations();
      return {
        count: running.length,
        name: (running[0] as CSSAnimation | undefined)?.animationName,
        delay: getComputedStyle(node).animationDelay,
      };
    }),
  );
  for (const a of animations) {
    expect(a.count).toBe(1);
    expect(a.name).toMatch(/rise/);
  }
  expect(animations.map((a) => a.delay)).toEqual([
    '0s',
    '0.08s',
    '0.16s',
    '0.24s',
  ]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the intro has no animations and is fully opaque at load', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PATH);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const opacities = await introItems(page).evaluateAll((nodes) =>
      nodes.map((n) => getComputedStyle(n).opacity),
    );
    expect(opacities).toEqual(['1', '1', '1', '1']);
  });
});

test('desktop: the nav and the prose sit side by side, the figure is 800px', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(PATH);
  await fontsReady(page);
  const navBox = await nav(page).boundingBox();
  const proseBox = await prose(page).boundingBox();
  expect(navBox).not.toBeNull();
  expect(proseBox).not.toBeNull();
  expect(Math.abs(navBox!.y - proseBox!.y)).toBeLessThan(1);
  expect(navBox!.x + navBox!.width).toBeLessThanOrEqual(proseBox!.x);
  expect(proseBox!.width).toBeLessThanOrEqual(720);
  const shot = page.locator('article figure img');
  await expect(shot).toHaveCount(1);
  const width = await shot.evaluate((n) => n.getBoundingClientRect().width);
  expect(Math.abs(width - 800)).toBeLessThanOrEqual(1);
});

for (const width of [900, 910]) {
  test(`${width}px: the nav stays beside the prose and clear of it while sticky`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    await fontsReady(page);
    const navBox = await nav(page).boundingBox();
    const proseBox = await prose(page).boundingBox();
    expect(navBox).not.toBeNull();
    expect(proseBox).not.toBeNull();
    expect(Math.abs(navBox!.y - proseBox!.y)).toBeLessThan(1);
    expect(navBox!.x + navBox!.width).toBeLessThanOrEqual(proseBox!.x);

    await page.evaluate(() =>
      document.getElementById('key-decisions')?.scrollIntoView(),
    );
    await expect
      .poll(async () => (await nav(page).boundingBox())?.y)
      .toBeLessThan(100);
    const stuckNav = await nav(page).boundingBox();
    const stuckProse = await prose(page).boundingBox();
    expect(stuckNav!.x + stuckNav!.width).toBeLessThanOrEqual(stuckProse!.x);
  });
}

test('mobile: the nav sits above the prose and is not sticky', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto(PATH);
  await fontsReady(page);
  const navBox = await nav(page).boundingBox();
  const proseBox = await prose(page).boundingBox();
  expect(navBox!.y + navBox!.height).toBeLessThanOrEqual(proseBox!.y);
  expect(await nav(page).evaluate((n) => getComputedStyle(n).position)).toBe(
    'static',
  );
});

for (const width of [320, 390, 899, 900, 1440]) {
  test(`no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    await fontsReady(page);
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });
}

for (const width of [1440, 1280, 900, 899, 390, 320]) {
  test(`result values stay on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    await fontsReady(page);
    const cards = page.locator('#results + ul > li');
    await expect(cards).toHaveCount(3);
    const measured = await cards.evaluateAll((nodes) =>
      nodes.map((card) => {
        const value = card.firstElementChild as HTMLElement;
        const cardStyle = getComputedStyle(card);
        const content =
          card.clientWidth -
          parseFloat(cardStyle.paddingLeft) -
          parseFloat(cardStyle.paddingRight);
        return {
          text: value.textContent,
          height: value.getBoundingClientRect().height,
          lineHeight: parseFloat(getComputedStyle(value).lineHeight),
          scrollWidth: value.scrollWidth,
          content,
        };
      }),
    );
    for (const m of measured) {
      expect(m.height, `${m.text} height`).toBeLessThan(m.lineHeight * 1.5);
      expect(m.scrollWidth, `${m.text} width`).toBeLessThanOrEqual(m.content);
    }
  });
}

const TARGETS = {
  desktop: { viewport: DESKTOP, intro: 2, nav: 7, back: 1 },
  mobile: { viewport: MOBILE, intro: 2, nav: 7, back: 1 },
};

for (const [name, config] of Object.entries(TARGETS)) {
  test(`touch targets in the intro, nav and back card on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(config.viewport);
    await page.goto(PATH);
    await fontsReady(page);
    expect(await expectTouchTargets(intro(page))).toBe(config.intro);
    expect(await expectTouchTargets(nav(page))).toBe(config.nav);
    expect(await expectTouchTargets(backCard(page))).toBe(config.back);
  });
}

test('both back links go to the home work section', async ({ page }) => {
  await page.goto(PATH);
  for (const link of [
    intro(page).getByRole('link', { name: 'All selected work' }),
    backCard(page).getByRole('link', { name: /All selected work/ }),
  ]) {
    await expect(link).toHaveAttribute('href', '/#work');
  }
  await backCard(page).getByRole('link').click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator('#work')).toBeAttached();
});

test('the closing paragraph sits 24px below the results list', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(PATH);
  await fontsReady(page);
  const list = await page.locator('#results + ul').boundingBox();
  const closing = await page.locator('#results + ul + p').boundingBox();
  expect(list).not.toBeNull();
  expect(closing).not.toBeNull();
  const gap = closing!.y - (list!.y + list!.height);
  expect(Math.abs(gap - 24)).toBeLessThanOrEqual(1);
});

test('the note in My role sits 16px below the paragraph above it', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(PATH);
  await fontsReady(page);
  const para = await page.locator('#my-role + p').boundingBox();
  const note = await page.locator('#my-role + p + div').boundingBox();
  expect(para).not.toBeNull();
  expect(note).not.toBeNull();
  const gap = note!.y - (para!.y + para!.height);
  expect(Math.abs(gap - 16)).toBeLessThanOrEqual(1);
});

for (const [name, viewport] of [
  ['desktop', DESKTOP],
  ['mobile', MOBILE],
] as const) {
  test(`the back card sits 96px above the footer at ${name} width`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PATH);
    await fontsReady(page);
    const gap = await page.evaluate(() => {
      const link = document
        .querySelector('nav[aria-label="More"] a')!
        .getBoundingClientRect();
      const footer = document.querySelector('footer#contact')!;
      return footer.getBoundingClientRect().top - link.bottom;
    });
    expect(Math.abs(gap - 96)).toBeLessThanOrEqual(1);
  });
}
