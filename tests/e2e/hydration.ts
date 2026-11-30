import { expect, type Locator } from '@playwright/test';

// Resolves once React has hydrated the element. A click before then lands on
// static markup and does nothing, and listeners added on mount are missing.
export async function hydrated(element: Locator): Promise<void> {
  await expect
    .poll(() =>
      element.evaluate((node) =>
        Object.keys(node).some((key) => key.startsWith('__reactFiber$')),
      ),
    )
    .toBe(true);
}
