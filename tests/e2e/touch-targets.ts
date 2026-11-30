import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';

// Asserts every visible link and button in the region is at least 44×44 and
// returns how many it checked.
export async function expectTouchTargets(region: Locator) {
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
