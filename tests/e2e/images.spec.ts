import { test, expect, type Page } from '@playwright/test';
import { images } from '../../content/images';

test.use({ deviceScaleFactor: 2 });

const sizes = [
  {
    name: 'desktop',
    size: { width: 1280, height: 800 },
    id: images.portrait.id,
  },
  {
    name: 'wide desktop',
    size: { width: 1440, height: 900 },
    id: images.portrait.id,
  },
  { name: 'mobile', size: { width: 390, height: 844 }, id: images.headshot.id },
] as const;

async function loadAll(page: Page) {
  const imgs = page.locator('img');
  const count = await imgs.count();
  for (let i = 0; i < count; i++) {
    const img = imgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        img.evaluate((n: HTMLImageElement) => n.complete && n.naturalWidth > 0),
      )
      .toBe(true);
  }
  return count;
}

const pages = ['/', '/work/cite-check-report/'] as const;

for (const path of pages)
  for (const { name, size, id } of sizes) {
    test(`every image on ${path} is sharp and unstretched at 2x on ${name}`, async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize(size);
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(await loadAll(page)).toBeGreaterThanOrEqual(path === '/' ? 2 : 1);
      // img.naturalWidth is the file width divided by the srcset density, so
      // decode the chosen file on its own to get its real pixel size.
      const measures = await page.locator('img').evaluateAll((nodes) =>
        Promise.all(
          (nodes as HTMLImageElement[]).map(async (img) => {
            const file = new Image();
            file.src = img.currentSrc;
            await file.decode();
            return {
              src: img.currentSrc,
              naturalWidth: file.naturalWidth,
              naturalHeight: file.naturalHeight,
              clientWidth: img.clientWidth,
              clientHeight: img.clientHeight,
              inAbout: Boolean(img.closest('#about')),
            };
          }),
        ),
      );
      for (const m of measures) {
        const label = m.src;
        expect(
          m.naturalWidth / m.clientWidth,
          `${label} density`,
        ).toBeGreaterThanOrEqual(1.95);
        expect(
          Math.abs(
            m.naturalWidth / m.naturalHeight - m.clientWidth / m.clientHeight,
          ),
          `${label} aspect`,
        ).toBeLessThan(0.02);
        if (browserName === 'chromium') expect(m.src).toMatch(/\.avif$/);
        else expect(m.src).toMatch(/\.(avif|webp)$/);
      }
      if (path === '/') {
        const about = measures.find((m) => m.inAbout)!;
        expect(about.src).toContain(id);
      } else {
        for (const m of measures)
          expect(m.clientWidth, `${m.src} width`).toBeLessThanOrEqual(800);
      }
    });
  }
