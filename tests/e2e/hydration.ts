import { expect, type Locator } from '@playwright/test';

// Resolves once React's hydration render has reached the element, so a click
// reaches React rather than static markup. It does not wait for effects:
// a listener added in useEffect may not be attached yet.
export async function hydrated(element: Locator): Promise<void> {
  await expect
    .poll(() =>
      element.evaluate((node) =>
        Object.keys(node).some((key) => key.startsWith('__reactFiber$')),
      ),
    )
    .toBe(true);
}
