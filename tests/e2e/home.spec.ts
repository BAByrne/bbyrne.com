import { test, expect, type Locator, type Page } from '@playwright/test';
import { expectTouchTargets } from './touch-targets';

const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };
const HERO_TITLE =
  'Senior front-end & full-stack engineer — React, TypeScript, design systems.';

const hero = (page: Page) => page.locator('#top');
// Pill, h1, lede block, button row and strip.
const heroItems = (page: Page) => page.locator('#top > .container > *');
const arrow = (page: Page) =>
  hero(page)
    .getByRole('link', { name: 'LinkedIn' })
    .locator('svg')
    .locator('..');

test('home renders the hero', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(
    'Brian Byrne — Senior front-end & full-stack engineer',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(HERO_TITLE);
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
      HERO_TITLE,
    );
  });
});

test('the skip link is the first tab stop, visible when focused, and moves focus to main', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const box = await skip.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
});

test('focused elements show the 2px accent outline', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement!);
    return {
      style: s.outlineStyle,
      width: s.outlineWidth,
      offset: s.outlineOffset,
    };
  });
  expect(outline).toEqual({ style: 'solid', width: '2px', offset: '3px' });
});

test('body text uses Geist', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(
    () => getComputedStyle(document.body).fontFamily,
  );
  expect(family.toLowerCase()).toContain('geist');
});

test('the hero items rise in a 80ms stagger', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const items = heroItems(page);
  await expect(items).toHaveCount(5);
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
    '0.32s',
  ]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the hero has no animations and is fully opaque at load', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const opacities = await heroItems(page).evaluateAll((nodes) =>
      nodes.map((n) => getComputedStyle(n).opacity),
    );
    expect(opacities).toEqual(['1', '1', '1', '1', '1']);
  });

  test('the arrow does not nudge on hover', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/');
    const link = hero(page).getByRole('link', { name: 'LinkedIn' });
    await link.hover();
    expect(await link.evaluate((n) => n.matches(':hover'))).toBe(true);
    await page.waitForTimeout(400);
    expect(
      await arrow(page).evaluate((n) => getComputedStyle(n).transform),
    ).toBe('none');
  });
});

test('the arrow nudges when the LinkedIn button is hovered', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await hero(page).getByRole('link', { name: 'LinkedIn' }).hover();
  await expect
    .poll(() => arrow(page).evaluate((n) => getComputedStyle(n).transform))
    .not.toBe('none');
});

test('mobile: the résumé button spans the row and the rest share the next', async ({
  page,
}) => {
  await page.setViewportSize(MOBILE);
  await page.goto('/');
  // The rise animation moves the buttons, so measure them once it is done.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
  const box = async (name: string | RegExp) =>
    (await hero(page).getByRole('link', { name }).boundingBox())!;
  const resume = await box(/Download résumé/);
  const linkedin = await box('LinkedIn');
  const github = await box('GitHub');
  const email = await box('Email');
  expect(resume.width).toBeGreaterThan(linkedin.width * 2.5);
  for (const b of [linkedin, github, email]) {
    expect(b.height).toBeGreaterThanOrEqual(48);
    expect(b.y).toBeGreaterThan(resume.y + resume.height - 1);
    expect(b.y).toBeCloseTo(linkedin.y, 0);
  }
});

test('the hero email button is named for the breakpoint', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await expect(
    hero(page).getByRole('link', { name: 'me@bbyrne.com', exact: true }),
  ).toBeVisible();
  await page.setViewportSize(MOBILE);
  await expect(
    hero(page).getByRole('link', { name: 'Email', exact: true }),
  ).toBeVisible();
});

for (const [name, size] of [
  ['desktop', DESKTOP],
  ['mobile', MOBILE],
] as const) {
  test(`every visible hero control is at least 44×44 on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    expect(await expectTouchTargets(hero(page))).toBe(4);
  });
}

const work = (page: Page) => page.locator('#work');
const grid = (page: Page) =>
  work(page).locator('article').first().locator('..');
const card = (page: Page, title: string) =>
  work(page).locator('article').filter({ hasText: title });
const shot = (page: Page) =>
  card(page, 'Cite Check Report').locator('figure img');
const width = (locator: Locator) =>
  locator.evaluate((n) => n.getBoundingClientRect().width);

test('work: featured and wide cards span the grid; half cards sit side by side', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const gridWidth = await width(grid(page));
  expect(await width(card(page, 'Cite Check Report'))).toBeCloseTo(
    gridWidth,
    0,
  );
  expect(await width(card(page, 'Front-end component library'))).toBeCloseTo(
    gridWidth,
    0,
  );
  const live = (await card(page, 'Live Tail').boundingBox())!;
  const selector = (await card(page, 'Log Group Selector').boundingBox())!;
  expect(live.width).toBeCloseTo(selector.width, 0);
  expect(live.y).toBeCloseTo(selector.y, 0);
  expect(selector.x).toBeGreaterThan(live.x + live.width - 1);
});

test('work: the featured image is large and fills its frame on desktop, and fits at 320px', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await shot(page).scrollIntoViewIfNeeded();
  const imageWidth = await width(shot(page));
  expect(imageWidth).toBeGreaterThanOrEqual(400);
  const content = await card(page, 'Cite Check Report')
    .locator('figure')
    .evaluate((n) => {
      const s = getComputedStyle(n);
      return (
        n.getBoundingClientRect().width -
        parseFloat(s.paddingLeft) -
        parseFloat(s.paddingRight)
      );
    });
  expect(Math.abs(imageWidth - content)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await width(shot(page))).toBeLessThanOrEqual(
    await width(card(page, 'Cite Check Report')),
  );
});

test('work: hovering the featured card scales the image', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const featured = card(page, 'Cite Check Report');
  await featured.scrollIntoViewIfNeeded();
  await featured.hover();
  expect(await featured.evaluate((n) => n.matches(':hover'))).toBe(true);
  await expect
    .poll(() => shot(page).evaluate((n) => getComputedStyle(n).transform))
    .not.toBe('none');
});

test.describe('work, reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the featured image does not scale on hover', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/');
    const featured = card(page, 'Cite Check Report');
    await featured.scrollIntoViewIfNeeded();
    await featured.hover();
    expect(await featured.evaluate((n) => n.matches(':hover'))).toBe(true);
    await expect(shot(page)).toHaveCSS('transform', 'none');
  });
});

for (const [name, size] of [
  ['desktop', DESKTOP],
  ['mobile', MOBILE],
] as const) {
  test(`every visible link in #work is at least 44×44 on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    expect(await expectTouchTargets(work(page))).toBeGreaterThan(0);
  });
}

test.describe('impact', () => {
  const values = (page: Page) => page.locator('#impact li > span:nth-child(2)');
  const widths = [1440, 1280, 1024, 900, 899, 390, 320];

  for (const width of widths) {
    test(`stat values stay on one line and inside their card at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await page.locator('#impact').scrollIntoViewIfNeeded();
      await expect(values(page)).toHaveCount(4);
      const measures = await values(page).evaluateAll((nodes) =>
        nodes.map((node) => {
          const el = node as HTMLElement;
          const style = getComputedStyle(el);
          const card = getComputedStyle(el.parentElement!);
          const content =
            el.parentElement!.clientWidth -
            parseFloat(card.paddingLeft) -
            parseFloat(card.paddingRight);
          return {
            text: el.textContent,
            height: el.getBoundingClientRect().height,
            lineHeight:
              style.lineHeight === 'normal'
                ? parseFloat(style.fontSize) * 1.2
                : parseFloat(style.lineHeight),
            scrollWidth: el.scrollWidth,
            content,
          };
        }),
      );
      for (const m of measures) {
        expect(m.height, m.text ?? '').toBeLessThan(m.lineHeight * 1.5);
        expect(m.scrollWidth, m.text ?? '').toBeLessThanOrEqual(m.content);
      }
    });
  }

  test('the stats form two columns at 390px', async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/');
    await page.locator('#impact').scrollIntoViewIfNeeded();
    const tops = await page
      .locator('#impact li')
      .evaluateAll((nodes) =>
        nodes.map((n) => Math.round(n.getBoundingClientRect().top + scrollY)),
      );
    expect(tops[0]).toBe(tops[1]);
    expect(tops[2]).toBeGreaterThan(tops[0]!);
  });
});

test('sections appear in order and every nav target exists once', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('main h2')).toHaveText([
    'Selected work',
    'Impact, by the numbers',
    'About',
    'Skills',
  ]);
  for (const id of ['work', 'impact', 'about', 'skills', 'contact']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test.describe('skills', () => {
  for (const size of [{ width: 1440, height: 900 }, MOBILE]) {
    test(`the divider sits on the content box at ${size.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const skills = page.locator('#skills');
      await skills.scrollIntoViewIfNeeded();
      const section = (await skills.boundingBox())!;
      const heading = (await skills
        .getByRole('heading', { level: 2 })
        .boundingBox())!;
      const grid = (await skills
        .locator('h3')
        .first()
        .locator('../..')
        .boundingBox())!;
      expect(Math.abs(section.x - heading.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(section.width - grid.width)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe('about', () => {
  test('mobile: the headshot is 88×88 beside the heading; caption and facts are hidden', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const about = page.locator('#about');
    await about.scrollIntoViewIfNeeded();
    const img = about.locator('img');
    const heading = about.getByRole('heading', { level: 2 });
    await expect
      .poll(() => img.evaluate((n) => n.getBoundingClientRect().width))
      .toBe(88);
    const i = (await img.boundingBox())!;
    const h = (await heading.boundingBox())!;
    expect(i.height).toBeCloseTo(88, 0);
    expect(h.y).toBeLessThan(i.y + i.height);
    expect(h.y + h.height).toBeGreaterThan(i.y);
    expect(h.x).toBeGreaterThan(i.x + i.width - 1);
    await expect(about.locator('figcaption')).toBeHidden();
    await expect(about.locator('dl')).toBeHidden();
  });
});
