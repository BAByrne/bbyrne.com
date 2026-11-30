import { test, expect, type Page } from '@playwright/test';
import { hydrated } from './hydration';

const PATH = '/work/cite-check-report/';
const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };

const SECTIONS = [
  { id: 'context', label: 'Context' },
  { id: 'my-role', label: 'My role' },
  { id: 'how-i-built-it', label: 'How I built it' },
  { id: 'key-decisions', label: 'Key decisions' },
  { id: 'a-year-of-iteration', label: 'A year of iteration' },
  { id: 'results', label: 'Results' },
];

const nav = (page: Page) =>
  page.getByRole('navigation', { name: 'On this page' });
const link = (page: Page, label: string) =>
  nav(page).getByRole('link', { name: label, exact: true });
const current = (page: Page) => nav(page).locator('[aria-current]');

async function open(page: Page, size = DESKTOP, path = PATH) {
  await page.setViewportSize(size);
  await page.goto(path);
  await hydrated(link(page, 'Context'));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function scrollHeadingTo(page: Page, id: string, y: number) {
  await page.evaluate(
    ([i, target]) => {
      const el = document.getElementById(i as string)!;
      const html = document.documentElement;
      const saved = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollBy(0, el.getBoundingClientRect().top - (target as number));
      html.style.scrollBehavior = saved;
    },
    [id, y],
  );
}

test('the first link is current at the top, and only one is', async ({
  page,
}) => {
  await open(page);
  await expect(link(page, 'Context')).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(current(page)).toHaveCount(1);
});

test('scrolling to a heading makes its link current', async ({ page }) => {
  await open(page);
  await scrollHeadingTo(page, 'how-i-built-it', 100);
  await expect
    .poll(() => link(page, 'How I built it').getAttribute('aria-current'))
    .toBe('location');
  await expect(current(page)).toHaveCount(1);
});

test('a click during smooth scroll never flashes another link', async ({
  page,
}) => {
  await open(page);
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('smooth');
  await page.evaluate(() => {
    const w = window as unknown as { __seen: string[] };
    w.__seen = [];
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target as HTMLElement;
        if (el.getAttribute('aria-current'))
          w.__seen.push(el.textContent ?? '');
      }
    });
    document.querySelectorAll('nav[aria-labelledby] a').forEach((a) =>
      observer.observe(a, {
        attributes: true,
        attributeFilter: ['aria-current'],
      }),
    );
  });
  await link(page, 'A year of iteration').click();
  await expect(link(page, 'A year of iteration')).toHaveAttribute(
    'aria-current',
    'location',
  );
  // Wait for the scroll to settle: scrollY unchanged for 300ms.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = window.scrollY;
        let since = performance.now();
        const tick = () => {
          const now = performance.now();
          if (window.scrollY !== last) {
            last = window.scrollY;
            since = now;
          }
          if (now - since >= 300) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
  const seen = await page.evaluate(
    () => (window as unknown as { __seen: string[] }).__seen,
  );
  expect(new Set(seen)).toEqual(new Set(['A year of iteration']));
  const { headingTop, bottomed } = await page.evaluate(() => {
    const el = document.getElementById('a-year-of-iteration')!;
    return {
      headingTop: el.getBoundingClientRect().top,
      bottomed:
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2,
    };
  });
  if (bottomed) {
    expect(headingTop).toBeLessThanOrEqual(34);
  } else {
    expect(Math.abs(headingTop - 32)).toBeLessThanOrEqual(2);
  }
  await expect(current(page)).toHaveCount(1);
  await expect(link(page, 'A year of iteration')).toHaveAttribute(
    'aria-current',
    'location',
  );
});

test('the last link is current at the bottom of the page', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect
    .poll(() => link(page, 'Results').getAttribute('aria-current'))
    .toBe('location');
  await expect(current(page)).toHaveCount(1);
});

test('a deep link marks its section current', async ({ page }) => {
  await open(page, DESKTOP, `${PATH}#key-decisions`);
  await expect
    .poll(() => link(page, 'Key decisions').getAttribute('aria-current'))
    .toBe('location');
  await expect(current(page)).toHaveCount(1);
});

test('Enter on a link follows it and focus moves on after the heading', async ({
  page,
}) => {
  await open(page);
  await link(page, 'Key decisions').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#key-decisions$/);
  await expect(link(page, 'Key decisions')).toHaveAttribute(
    'aria-current',
    'location',
  );
  await page.keyboard.press('Tab');
  const after = await page.evaluate(() => {
    const heading = document.getElementById('key-decisions')!;
    const focused = document.activeElement!;
    return Boolean(
      heading.compareDocumentPosition(focused) &
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
  expect(after).toBe(true);
});

test('back to top returns to the intro and the first link', async ({
  page,
}) => {
  await open(page);
  await scrollHeadingTo(page, 'results', 100);
  await expect(link(page, 'Results')).toHaveAttribute(
    'aria-current',
    'location',
  );
  await nav(page).getByRole('link', { name: 'Back to top' }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const r = document.getElementById('top')!.getBoundingClientRect();
        return r.top >= -1 && r.top < window.innerHeight;
      }),
    )
    .toBe(true);
  await expect(link(page, 'Context')).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(current(page)).toHaveCount(1);
});

test('the nav is sticky on desktop and static on mobile', async ({ page }) => {
  await open(page);
  await scrollHeadingTo(page, 'results', 100);
  const stuck = await nav(page).evaluate((n) => n.getBoundingClientRect().top);
  expect(Math.abs(stuck - 32)).toBeLessThanOrEqual(1);

  await open(page, MOBILE);
  await scrollHeadingTo(page, 'results', 100);
  const inView = await nav(page).evaluate((n) => {
    const r = n.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  });
  expect(inView).toBe(false);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('clicking jumps straight to the heading', async ({ page }) => {
    await open(page);
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe('auto');
    await link(page, 'Results').click();
    // Measured in the page after one animation frame.
    const result = await page.evaluate(
      () =>
        new Promise<{ top: number; bottomed: boolean }>((resolve) =>
          requestAnimationFrame(() =>
            resolve({
              top: document.getElementById('results')!.getBoundingClientRect()
                .top,
              bottomed:
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 2,
            }),
          ),
        ),
    );
    if (result.bottomed) expect(result.top).toBeLessThanOrEqual(34);
    else expect(Math.abs(result.top - 32)).toBeLessThanOrEqual(2);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the links work and nothing is marked current', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PATH);
    const links = nav(page).locator('ol a');
    await expect(links).toHaveCount(SECTIONS.length);
    for (const [i, s] of SECTIONS.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', `#${s.id}`);
      await expect(links.nth(i)).toHaveText(s.label);
    }
    await expect(page.locator('[aria-current]')).toHaveCount(0);
    await expect
      .poll(() =>
        page
          .locator('#top > :not(a)')
          .evaluateAll((nodes) =>
            nodes.map((n) => getComputedStyle(n).opacity),
          ),
      )
      .toEqual(['1', '1', '1', '1']);
    await links.nth(3).click();
    await expect(page).toHaveURL(/#key-decisions$/);
  });
});
