# Stage 2: Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The site's shared shell, in place and tested on every page: design tokens, self-hosted Geist, a light/dark theme that never flashes, Button and LinkButton, the header with its mobile menu, the footer, focus styles and the résumé PDF.

**Architecture:** `styles/tokens.css` is the approved token file. `app/layout.tsx` loads Geist through `next/font`, runs a small inline script in `<head>` that sets `.dark` and `.js` on `<html>` before first paint, and wraps every page in the skip link, `Header`, `<main id="main">` and `Footer`. All copy comes from `content/site.ts`. Only `ThemeToggle` and `MobileMenu` are client components. Every root-relative URL goes through Next's link and asset handling or `withBasePath`, and a link checker proves that, both with an empty base path and under the Pages base path.

**Tech Stack:** Next.js 16 (App Router, static export), React 19, TypeScript, CSS Modules, the `geist` font package, Vitest + Testing Library, Playwright + axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-site-design.md`

## Global Constraints

- Branch `stage-2-design-system`. One PR. This plan is committed on the branch before Task 1.
- Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Next 16 differs from older docs. The theme approach follows `01-app/02-guides/preventing-flash-before-hydration.md`; fonts follow `01-app/01-getting-started/13-fonts.md` and `01-app/03-api-reference/02-components/font.md`.
- Run every command with Node 22 active (`.nvmrc`). Locally, browser tests run with `pnpm test:e2e:chrome`. CI runs Chromium, Firefox and WebKit, and it is the source of truth.
- Keep the deliberate version pins (ESLint `^9`, TypeScript `~6.0.3`, `@types/node` `^22`). `pnpm install` must stay free of peer-dependency warnings.
- Styling is CSS Modules plus `styles/tokens.css` and `styles/globals.css`. No Tailwind, no CSS-in-JS, no inline `style` props.
- Components never hard-code copy. Every visible string and every URL lives in `content/site.ts`.
- Server components by default. The only client components are `components/ThemeToggle.tsx` and `components/MobileMenu.tsx`. Each is added to `ALLOWED_CLIENT_COMPONENTS` in `tests/unit/client-components.test.ts` in the commit that creates it.
- Every root-relative URL to a page or a file in `public/` goes through `next/link` or `withBasePath`. Never write a bare `"/…"` string into an `href` or `src`.
- Motion is CSS only. Hover transitions use `var(--dur-hover)`, which `tokens.css` sets to `0ms` under `prefers-reduced-motion`. Smooth scrolling is on only under `prefers-reduced-motion: no-preference`.
- Focus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }`. Every interactive element is at least 44×44 CSS px.
- Never loosen a gate or threshold: Lighthouse 0.95 in every category, JavaScript cap `154000` bytes in `budget.json`, axe clean in both themes. The Lighthouse performance margin is thin. Fonts must not cause layout shift: use `next/font`'s preload and fallback metrics, and do not add a second font loading path.
- Nothing from the private design reference is committed except `tokens.css`. Read the private content notes before writing copy. Plans, docs, commit messages, comments and PR text never mention the local machine, local paths, domain or DNS details, or repository security settings.
- Conventional Commits. Keep agent co-author lines. Use `fix:` only for problems actually found. Check every commit message before committing: history is not rewritten in this repo.
- No placeholder copy or stub files for things still owed. The email split button is stage 3. This stage's footer has no email element, and `content/site.ts` gets no email field yet.

## Review Focus

1. **Site served under the Pages base path.** On the `github.io` address, the résumé link, font files, nav links and the 404 page's links must all carry `/bbyrne.com`. The PR gates build with an empty base path, so a bare `"/x"` passes them and breaks only after merge. Pinned by the link checker and a base-path build in CI (Task 2).
2. **JavaScript disabled or failed to load.** The mobile nav must still be reachable (shown as a plain list, with no dead menu button), and the page must render in the light theme. Pinned by end-to-end tests in Task 4 and the "scripts blocked" theme test in Task 3.
3. **Storage unavailable** (private browsing, blocked site data). The head script must not throw. It falls back to the OS preference, and the toggle still switches the theme for the visit. Pinned by unit tests in Task 3.
4. **OS theme changes while the page is open.** With no stored choice, the page follows the change. After the visitor chooses, their choice wins over the OS on this and later visits. Pinned by end-to-end tests in Task 3.
5. **Narrow screens and keyboard use of the menu.** At 320px with the menu open there must be no horizontal scroll. Escape closes the menu and returns focus to its button, and choosing a link closes it. Pinned by Task 4.

---

## File structure

| File | Responsibility |
| --- | --- |
| `styles/tokens.css` | The approved tokens, values unchanged (moved from the design reference) |
| `styles/globals.css` | Base element styles, Geist font variables, focus ring, container, skip link, `[hidden]`, smooth scroll (replaces `app/globals.css`) |
| `content/site.ts` | All shell copy and URLs: metadata, skip link, nav, theme labels, résumé, social links, footer |
| `lib/base-path.ts` | `withBasePath(path)` for root-relative URLs that are not page links |
| `lib/theme.ts` | Theme storage key, reading, applying, persisting and following the OS |
| `lib/theme-script.ts` | The inline head script, as a string built from `lib/theme.ts` constants |
| `components/icons.tsx` | Download, sun, moon and menu SVG icons (`aria-hidden`) |
| `components/Button.tsx` + `.module.css` | `Button` and `LinkButton`: pill, primary/secondary, 52px or 44px |
| `components/ThemeToggle.tsx` + `.module.css` | Client: the 44px round toggle |
| `components/MobileMenu.tsx` + `.module.css` | Client: the menu button and the stacked nav below the header |
| `components/Header.tsx` + `.module.css` | Brand, desktop nav, toggle, Résumé button, mobile menu |
| `components/Footer.tsx` + `.module.css` | `id="contact"`, heading, lede, button row, bottom strip |
| `app/layout.tsx` | Fonts, head script, skip link, Header, `<main id="main">`, Footer |
| `public/brian-byrne-resume.pdf` | The résumé Brian supplied |
| `scripts/check-links.mjs` | Fails when a root-relative URL in `out/` lacks the base path or points at nothing |
| `docs/design.md` | Written description of the design system (no images) |

---

### Task 1: Tokens, fonts, global styles and the page shell

**Files:**
- Create: `styles/tokens.css`, `styles/globals.css`, `content/site.ts`
- Delete: `app/globals.css`
- Modify: `app/layout.tsx`, `app/page.tsx`, `app/not-found.tsx`, `package.json` (add `geist`)
- Test: `tests/unit/export.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: `site` (default export is not used; named export `site`, declared `as const`) from `content/site.ts`, starting with `site.name = 'Brian Byrne'`, `site.metadata.title`, `site.metadata.description` (the current values moved from `layout.tsx`), `site.skipLink = 'Skip to content'`. Later tasks add keys. The layout renders `<main id="main" tabIndex={-1}>`, so pages render their content without their own `<main>`. Global classes: `container` (max-width `var(--container)`, inline padding `var(--gutter)`, centred) and `skip-link`.

- [ ] **Step 1: Write the failing tests**

Add to `tests/unit/export.test.ts`:

```ts
const home = () => readFileSync('out/index.html', 'utf8');

test('Geist sans and mono are self-hosted and preloaded', () => {
  const preloads = [...home().matchAll(/<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>/g)];
  expect(preloads.length).toBeGreaterThanOrEqual(2);
  for (const [tag] of preloads) {
    const href = /\bhref="([^"]+\.woff2)"/.exec(tag)?.[1];
    expect(href).toBeDefined();
    expect(existsSync(`out${href}`)).toBe(true);
  }
});

test('no font or stylesheet is loaded from another origin', () => {
  expect(home()).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  expect(home()).not.toMatch(/<link\b[^>]*rel="stylesheet"[^>]*href="(https?:)?\/\//);
});

test('every page has one main landmark with id "main" and a skip link to it', () => {
  for (const page of ['out/index.html', 'out/404.html']) {
    const html = readFileSync(page, 'utf8');
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).toMatch(/<main\b[^>]*id="main"/);
    expect(html).toMatch(/<a\b[^>]*href="#main"[^>]*>Skip to content<\/a>/);
  }
});
```

Add to `tests/e2e/home.spec.ts`:

```ts
test('the skip link is the first tab stop, visible when focused, and moves focus to main', async ({ page }) => {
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
    return { style: s.outlineStyle, width: s.outlineWidth, offset: s.outlineOffset };
  });
  expect(outline).toEqual({ style: 'solid', width: '2px', offset: '3px' });
});

test('body text uses Geist', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family.toLowerCase()).toContain('geist');
});
```

Keep the existing home tests, including the 320px and no-JavaScript ones.

- [ ] **Step 2: Run the tests and see them fail**

Run: `pnpm build && pnpm test:build && pnpm test:e2e:chrome`
Expected: the three new export tests and three new e2e tests FAIL. The existing ones pass.

- [ ] **Step 3: Add the tokens, fonts and global styles**

Copy the design reference's `tokens.css` to `styles/tokens.css` and format it with Prettier. No value may change. Run `pnpm add geist`. In `app/layout.tsx`, import `GeistSans` from `geist/font/sans` and `GeistMono` from `geist/font/mono`, and put both `.variable` classes on `<html>` (check the variable names in the package; expected `--font-geist-sans` and `--font-geist-mono`). `styles/globals.css` imports nothing (the layout imports `tokens.css` and then `globals.css`). It overrides `--font-sans: var(--font-geist-sans), system-ui, sans-serif` and `--font-mono: var(--font-geist-mono), ui-monospace, monospace`, with a comment that `next/font` generates the family names. It also sets: `:root { color-scheme: light }` and `:root.dark { color-scheme: dark }`; body background `var(--bg)`, colour `var(--ink)`, `font-family: var(--font-sans)`, `font-size: var(--text-body)`, line-height 1.6, `-webkit-font-smoothing: antialiased`; links `color: var(--ink)` and hover `var(--accent)`; the focus ring from Global Constraints; `[hidden] { display: none !important }`; `scroll-behavior: smooth` on `html` under `prefers-reduced-motion: no-preference`; `.container`; `.skip-link`, which is off-screen until focused, then shown top-left at least 44px high using the secondary button look; and `main:focus { outline: none }` (main gets focus only from the skip link).

- [ ] **Step 4: Build the shell into the layout**

Create `content/site.ts` with the keys in Interfaces, and use `site.metadata` in the layout. The layout body is the skip link (`href="#main"`, text `site.skipLink`), then `<main id="main" tabIndex={-1}>{children}</main>`. Header and Footer slot in around `main` in Tasks 4 and 5. `app/page.tsx` and `app/not-found.tsx` drop their `<main>` and wrap their content in `<div className="container">`, keeping their current copy. Give the home h1 the hero style from the tokens (`--text-hero`, weight 600, tracking -0.04em, leading 1.02) so the placeholder shows the type scale.

- [ ] **Step 5: Run the tests**

Run: `pnpm test && pnpm build && pnpm test:build && pnpm test:e2e:chrome && pnpm budget`
Expected: all PASS. The budget is under the cap.

- [ ] **Step 6: Commit**

Commits: `feat: add design tokens and global styles`, `feat: self-host Geist through next/font`, `feat: add skip link and main landmark to the layout`.

---

### Task 2: Button, LinkButton, base-path handling, the résumé and the link checker

**Files:**
- Create: `lib/base-path.ts`, `components/icons.tsx`, `components/Button.tsx`, `components/Button.module.css`, `scripts/check-links.mjs`, `public/brian-byrne-resume.pdf`
- Modify: `next.config.ts`, `package.json` (scripts), `.github/workflows/checks.yml`, `README.md` (commands), `content/site.ts`
- Test: `tests/unit/base-path.test.ts`, `tests/unit/Button.test.tsx`, `tests/unit/check-links.test.ts`

**Interfaces:**
- Consumes: `site` from Task 1.
- Produces:
  - `withBasePath(path: string): string` from `lib/base-path.ts`. It prefixes `process.env.NEXT_PUBLIC_BASE_PATH` (read at call time) to paths that start with a single `/`, and returns anything else unchanged. `next.config.ts` sets `env: { NEXT_PUBLIC_BASE_PATH: basePath }` from the same `PAGES_BASE_PATH` value.
  - `DownloadIcon`, `SunIcon`, `MoonIcon`, `MenuIcon` from `components/icons.tsx`: no props, `aria-hidden="true"`, `stroke="currentColor"`. Paths come from the design's header SVGs: 18px sun, moon and menu at stroke 1.8, and the 16px download icon at stroke 2.
  - `Button(props: { variant?: 'primary' | 'secondary'; size?: 'md' | 'sm'; icon?: ReactNode; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>)`, which renders `<button type="button">` by default.
  - `LinkButton(props: { href: string; variant?: 'primary' | 'secondary'; size?: 'md' | 'sm'; icon?: ReactNode; download?: boolean; children: ReactNode })`, which renders `<a>`. A root-relative `href` goes through `withBasePath`. Defaults: `variant: 'secondary'`, `size: 'md'`.
  - `site.resume = { href: '/brian-byrne-resume.pdf', label: 'Résumé', footerLabel: 'Résumé (PDF)' }`.
  - Scripts: `pnpm check:links` (checks `out/` with an empty base path) and `pnpm test:base-path` (builds with `PAGES_BASE_PATH=/bbyrne.com`, then checks with that base path).
  - `findLinkProblems(outDir: string, basePath: string): { page: string; url: string; reason: 'missing base path' | 'not found' }[]` from `scripts/check-links.mjs`.

- [ ] **Step 1: Write the failing unit tests**

`tests/unit/base-path.test.ts`: with `vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '')`, `withBasePath('/brian-byrne-resume.pdf')` is `'/brian-byrne-resume.pdf'`. With `'/bbyrne.com'`, it is `'/bbyrne.com/brian-byrne-resume.pdf'`. With `'/bbyrne.com'`, these come back unchanged: `'https://github.com/BAByrne'`, `'//cdn.example/x'`, `'#main'`, `'mailto:a@b.c'`.

`tests/unit/Button.test.tsx`:
- `LinkButton` with `href="/brian-byrne-resume.pdf" download` and base `'/bbyrne.com'` renders a link whose `href` attribute is `'/bbyrne.com/brian-byrne-resume.pdf'` and which has a `download` attribute.
- `LinkButton` with an `https://` href has no `target` attribute. External links open in the same tab.
- The `icon` renders before the label, and the link's accessible name is the label only.
- `Button` renders `type="button"` and passes `onClick` through.
- `variant="primary"` and `variant="secondary"` produce different class names, and so do `size="md"` and `size="sm"`.

`tests/unit/check-links.test.ts` builds fixture `out/` folders in a temp directory, like `js-budget.test.ts`:
- `<a href="/bbyrne.com/x.pdf">` with `x.pdf` present and base `/bbyrne.com` gives `[]`.
- `<a href="/x.pdf">` with base `/bbyrne.com` gives `[{ page: 'index.html', url: '/x.pdf', reason: 'missing base path' }]`.
- `<a href="/gone.pdf">` with base `''` gives a `'not found'` problem.
- These resolve: `/` and `/#work` (to `index.html`), `/work/` (to `work/index.html`) and `/a.css?v=1`.
- Absolute, protocol-relative, `#…`, `mailto:` and `data:` URLs are ignored.
- `src`, every `srcset` candidate and CSS `url(/…)` in `.css` files under `outDir` are checked as well as `href`.
- Run as a CLI on a broken fixture, it exits 1 and prints `check links: index.html: /x.pdf (missing base path)`. With no HTML files it exits 1 with `check links: no pages found`.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL, because the modules do not exist.

- [ ] **Step 3: Implement**

Implement `withBasePath`, the icons, `Button`/`LinkButton` and `findLinkProblems` plus the CLI (`node scripts/check-links.mjs [basePath]`, reading `out/`), all to the Interfaces above. Button styles come from the design: pill radius `var(--radius-pill)`; `md` is 52px min-height with 0 20px padding (primary 0 24px) and 16px/500 primary or 15px/500 secondary text; `sm` is 44px min-height with 0 18px padding and 15px/500 text; icon gap 8px (10px for primary). Primary has `var(--accent)` background with `var(--on-accent)` text and `filter: brightness(1.1)` on hover. Secondary has a 1px `var(--line)` border on a transparent background with `var(--ink)` text, and its border becomes `var(--ink)` on hover. Transitions on `border-color` and `filter` use `var(--dur-hover)`. Neither variant changes text colour on hover (override the global link hover).

Add `site.resume`. Use the original file Brian supplied for `public/brian-byrne-resume.pdf`, copied byte for byte. Its metadata and text were checked against the private notes on 2026-11-29: no author, no paths, no excluded values. Re-run the content guard on it when staging.

Add `check:links` and `test:base-path` to `package.json`. In `checks.yml`, add `Check links` (`pnpm check:links`) right after `Build output tests`. Add `Build under the Pages base path and check links` (`pnpm test:base-path`) as the last step before the uploads, because it overwrites `out/`. Add both commands to the README command list. Note there that `test:base-path` leaves a base-path build in `out/`, so rebuild before previewing.

If the checker flags a URL that Next itself emits and that is correct on Pages, do not add a skip rule. Report the URL and why it is correct. Brian decides.

- [ ] **Step 4: Run the tests and the checker on a real build**

Run: `pnpm test && pnpm build && pnpm check:links && pnpm test:base-path && pnpm build`
Expected: all PASS. `check:links` passes with the résumé not yet linked from a page. That is expected; Task 4 links it.

- [ ] **Step 5: Commit**

Commits: `feat: add Button and LinkButton`, `feat: add the résumé PDF`, `test: check exported links against the base path`, `ci: check links with and without the Pages base path`.

---

### Task 3: Light and dark theme without a flash

**Files:**
- Create: `lib/theme.ts`, `lib/theme-script.ts`, `components/ThemeToggle.tsx`, `components/ThemeToggle.module.css`
- Modify: `app/layout.tsx`, `content/site.ts`, `tests/unit/client-components.test.ts`, `tests/e2e/a11y.spec.ts`
- Test: `tests/unit/theme-script.test.ts`, `tests/unit/ThemeToggle.test.tsx`, `tests/e2e/theme.spec.ts`

**Interfaces:**
- Consumes: `SunIcon`, `MoonIcon` from Task 2.
- Produces:
  - From `lib/theme.ts`: `THEME_STORAGE_KEY = 'theme'`; `type Theme = 'light' | 'dark'`; `readStoredTheme(): Theme | null`, which returns null on any error or unknown value; `systemTheme(): Theme`; `applyTheme(theme: Theme): void`, which toggles `.dark` on `document.documentElement`; `chooseTheme(theme: Theme): void`, which applies the theme and then tries to store it, ignoring storage errors; `followSystemTheme(): () => void`, which listens to `(prefers-color-scheme: dark)` and applies the OS theme only while `readStoredTheme()` is null, returning an unsubscribe function.
  - `THEME_SCRIPT: string` from `lib/theme-script.ts`. It is a self-contained IIFE with no imports at run time, built from `THEME_STORAGE_KEY`. It adds `js` to `<html>`, then adds `dark` if the stored value is `'dark'`, or if nothing valid is stored and the OS prefers dark. All of it sits inside `try/catch`, so it never throws.
  - `ThemeToggle()` (client, no props) from `components/ThemeToggle.tsx`.
  - `site.theme = { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' }`.

- [ ] **Step 1: Write the failing unit tests**

`tests/unit/theme-script.test.ts` runs `THEME_SCRIPT` with `new Function(THEME_SCRIPT)()` against jsdom. It resets `document.documentElement.className` before each test and stubs `window.matchMedia` and `localStorage` per case:

| stored | OS | expected `dark` class |
| --- | --- | --- |
| `'dark'` | light | yes |
| `'light'` | dark | no |
| none | dark | yes |
| none | light | no |
| `'purple'` | dark | yes (invalid value ignored) |
| `getItem` throws | dark | yes, and the script does not throw |
| `matchMedia` undefined | n/a, none stored | no, and the script does not throw |

Every case also expects the `js` class.

`tests/unit/ThemeToggle.test.tsx`:
- With no `dark` class, the button's name is `Switch to dark theme`. Clicking it adds `dark` to `<html>`, stores `'dark'` under `theme`, and the name becomes `Switch to light theme`. Clicking again reverses all three.
- If `localStorage.setItem` throws, a click still toggles the class and the label.
- If something else adds `dark` to `<html>` after mount (`followSystemTheme` or the head script), the label updates. This is the subscription test.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL, because the modules do not exist.

- [ ] **Step 3: Implement the theme modules and the toggle**

Implement `lib/theme.ts` and `lib/theme-script.ts` to the Interfaces. In `app/layout.tsx`, render `<script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />` as the first child of `<head>`, and put `suppressHydrationWarning` on `<html>`, as in the Next guide.

`ThemeToggle` reads the theme with `useSyncExternalStore`. Its subscription is a `MutationObserver` on `<html>`'s `class`. The client snapshot is `classList.contains('dark')`, and the server snapshot is `false`. In `useLayoutEffect`, it re-applies `.js` and the resolved theme, because the dev remount clears them (see the guide's "Re-applying attributes in development"). That call is a no-op in production. It calls `followSystemTheme()` in an effect and cleans it up. A click calls `chooseTheme` with the opposite theme.

Markup: a 44×44 round `<button type="button">` with a 1px `var(--line)` border, a transparent background and `var(--ink)` colour. It renders both icons. CSS shows the moon when `<html>` lacks `.dark` and the sun when it has it (`:global(.dark)` selector), so the icon is right before hydration. `aria-label` is `site.theme.toDark` or `site.theme.toLight`. The border becomes `var(--ink)` on hover.

Add `'components/ThemeToggle.tsx'` to `ALLOWED_CLIENT_COMPONENTS` in the same commit. Reason, in a comment: it switches and remembers the theme. The toggle is placed in the header in Task 4. Until then, render it nowhere. The unit tests cover it, and the e2e tests below start passing once Task 4 lands. Run Steps 4–5 for the script-only behaviour now.

- [ ] **Step 4: Write the e2e and accessibility tests**

`tests/e2e/theme.spec.ts`:
- **OS dark, nothing stored:** `<html>` has class `dark`, and the toggle is named `Switch to light theme`.
- **OS light, nothing stored:** no `dark` class.
- **Choice persists over the OS:** with OS dark, click the toggle. `<html>` has no `dark`, `localStorage.theme` is `'light'`, and after a reload it is still light.
- **Follows the OS until chosen:** load with OS light, `page.emulateMedia({ colorScheme: 'dark' })`, and `<html>` gains `dark`. Click the toggle (now light, stored), emulate dark again, and it stays light.
- **No flash, scripts blocked:** `page.route('**/_next/static/**/*.js', r => r.abort())`, then set `localStorage.theme = 'dark'` through `addInitScript` and load. `<html>` has `dark`, and `getComputedStyle(document.body).backgroundColor` is `rgb(13, 14, 17)`. This proves the head script does it before React.
- **JavaScript disabled:** no `dark` class with OS dark (accepted: no-JS visitors get the light theme), and the page is readable.

In `tests/e2e/a11y.spec.ts`, keep the `PAGES` loop and add `'/404.html'` to `PAGES`. For each theme, emulate the colour scheme, load the page, then assert that `<html>` has (dark) or lacks (light) the `dark` class before running axe. That way the test reaches the theme the way a visitor does and fails if the theme was never applied.

- [ ] **Step 5: Run the tests**

Run: `pnpm test && pnpm build && pnpm test:build && pnpm test:e2e:chrome`
Expected: unit tests PASS, and the a11y tests PASS in both themes. The `theme.spec.ts` tests that need the toggle fail until Task 4. Mark them `test.fixme` in this commit, and remove the `fixme` in Task 4. The other theme tests PASS.

- [ ] **Step 6: Commit**

Commits: `feat: apply the theme before first paint`, `feat: add ThemeToggle`, `test: run axe against the theme a visitor gets`.

---

### Task 4: Header and mobile menu

**Files:**
- Create: `components/Header.tsx`, `components/Header.module.css`, `components/MobileMenu.tsx`, `components/MobileMenu.module.css`
- Modify: `app/layout.tsx`, `content/site.ts`, `tests/unit/client-components.test.ts`, `tests/e2e/theme.spec.ts` (remove `fixme`), `tests/e2e/a11y.spec.ts`
- Test: `tests/unit/Header.test.tsx`, `tests/unit/MobileMenu.test.tsx`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Consumes: `ThemeToggle` (Task 3), `LinkButton`, `DownloadIcon`, `MenuIcon`, `site.resume` (Task 2).
- Produces:
  - `type NavItem = { label: string; href: string }`, exported from `content/site.ts`.
  - `site.nav: readonly NavItem[]`: Work `/#work`, Impact `/#impact`, About `/#about`, Skills `/#skills`, Contact `/#contact`.
  - `site.navLabel = 'Primary'`, `site.menuLabel = 'Menu'`.
  - `Header()` (server, no props).
  - `MobileMenu(props: { items: readonly NavItem[]; label: string; navLabel: string })` (client). It renders the menu button and, after it in the DOM, the `<nav>`.
  - `site.mark = 'BB'`.

- [ ] **Step 1: Write the failing unit tests**

`tests/unit/Header.test.tsx`, rendering `<Header />`:
- A `banner` landmark contains a link named `Brian Byrne` with `href="/"`. The BB mark is `aria-hidden`.
- The desktop nav, `getAllByRole('navigation', { name: 'Primary' })[0]`, contains exactly the five links, in order, with the hrefs from `site.nav`.
- A `Résumé` link points to the résumé path and has `download`.
- Buttons named `Switch to dark theme` and `Menu` are present.

`tests/unit/MobileMenu.test.tsx`:
- The `Menu` button starts with `aria-expanded="false"`, and its `aria-controls` equals the id of the nav it renders.
- A click sets `aria-expanded="true"`, and the nav has `data-open`.
- With the menu open, Escape sets `aria-expanded="false"` and moves focus to the button.
- Clicking a menu link closes the menu.
- When closed, the nav has no `data-open`.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL, because the components do not exist.

- [ ] **Step 3: Implement the header and the menu**

`Header` sits inside `.container` and renders `<header>`, which holds the brand link (`next/link` to `/`, so the base path applies), the desktop `<nav aria-label={site.navLabel}>` of `next/link` items, `ThemeToggle`, the `Résumé` `LinkButton` (`size="sm"`, `DownloadIcon`, `download`) and `MobileMenu`. Desktop values from the design: padding 24px 0 and a 1px `var(--line)` bottom border. The mark is 32px square, radius 8px, `var(--ink)` background, `var(--bg)` text, mono 13px/500, with a 10px gap to the name (600, 16px, tracking -0.01em). The brand link is at least 44px high. Nav links are 15px, `var(--muted)`, padding 10px 0, gap 24px, `var(--ink)` on hover, and each at least 44×44 (`min-width: 44px`, centred text). Toggle and Résumé sit 8px apart.

Below 900px (`@media (max-width: 899px)`), hide the desktop nav and the Résumé button, show the menu button, and use padding 12px 0 and a 30px mark at 12px. Media queries cannot read custom properties, so 900px is written as a literal. Record it in `docs/design.md`.

`MobileMenu`: the button is 44×44 round, styled like the toggle, with `MenuIcon`, `aria-label={label}`, `aria-expanded` and `aria-controls` (id from `useId`). The nav is a stacked column under the header: links 20px/500, padding 12px 0, a 1px `var(--line)` separator between links, and a bottom border. State lives in `useState`. Escape (a keydown listener while open) closes the menu and focuses the button. A link click closes it.

Progressive enhancement, with no `hidden` attribute: CSS hides the nav only under `:global(.js)` when it lacks `[data-open]`, and shows the menu button only under `:global(.js)`. Without JavaScript the mobile nav is a visible list and there is no dead button. At 900px and up, the button and the mobile nav are both `display: none`.

Add `'components/MobileMenu.tsx'` to `ALLOWED_CLIENT_COMPONENTS` in the same commit, with the reason. Render `Header` in the layout above `<main>`. Remove the `test.fixme` marks from `theme.spec.ts`.

- [ ] **Step 4: Write the e2e tests**

`tests/e2e/shell.spec.ts`:
- **Desktop 1280×800:** the nav links and the Résumé link are visible, and the `Menu` button is hidden.
- **Mobile 390×844:** the desktop nav and the Résumé button are hidden. `Menu` is visible with `aria-expanded="false"`, and the menu links are not visible. Click it: expanded, and five links visible. Press Escape: collapsed, and `Menu` is focused. Open it again and click `Contact`: collapsed, and the URL hash is `#contact`.
- **320×640 with the menu open:** `scrollWidth - clientWidth` is 0.
- **Touch targets** at 390×844 (menu open) and at 1280×800: every visible `a, button` inside `header` has a bounding box of at least 44×44.
- **No JavaScript at 390×844:** the five menu links are visible, and no `Menu` button is visible.
- **Résumé:** at 1280×800 the header link's `href` ends with `/brian-byrne-resume.pdf` and it has `download`. `page.request.get(href)` returns 200 with `content-type` containing `application/pdf`.

In `tests/e2e/a11y.spec.ts`, add a case for each theme at 390×844 with the menu open.

- [ ] **Step 5: Run the tests**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome && pnpm budget`
Expected: all PASS, including every `theme.spec.ts` test. Record the budget figure for the PR.

- [ ] **Step 6: Commit**

Commits: `feat: add the site header`, `feat: add the mobile menu`, `test: cover the header, menu and touch targets end to end`.

---

### Task 5: Footer

**Files:**
- Create: `components/Footer.tsx`, `components/Footer.module.css`
- Modify: `app/layout.tsx`, `content/site.ts`, `tests/e2e/shell.spec.ts`
- Test: `tests/unit/Footer.test.tsx`

**Interfaces:**
- Consumes: `LinkButton`, `DownloadIcon`, `site.resume` (Task 2).
- Produces:
  - `site.links = { linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/brianadambyrne' }, github: { label: 'GitHub · BAByrne', shortLabel: 'GitHub', href: 'https://github.com/BAByrne' }, repo: 'https://github.com/BAByrne/bbyrne.com' }`.
  - `site.footer = { heading: "Let's build something.", lede: "Hiring for a senior or staff front-end / full-stack role? I'd like to hear about it.", copyright: '© Brian Byrne', credit: 'Built with Next.js, TypeScript and Claude Code' }`.
  - `Footer()` (server, no props).

- [ ] **Step 1: Write the failing unit test**

`tests/unit/Footer.test.tsx`, rendering `<Footer />`:
- The `contentinfo` landmark has `id="contact"`.
- An h2 reads `Let's build something.`, followed by the lede text.
- The `Résumé (PDF)` link has `download` and the résumé href.
- The `LinkedIn` and `GitHub · BAByrne` links have the `site.links` hrefs.
- `© Brian Byrne` is shown.
- A link named `Built with Next.js, TypeScript and Claude Code` points to the repo URL.

- [ ] **Step 2: Run it and see it fail**

Run: `pnpm test`
Expected: FAIL, because `Footer` does not exist.

- [ ] **Step 3: Implement the footer**

`Footer` sits inside `.container`. Values from the design: padding 96px 0 40px and a 1px top border. The h2 uses `clamp(40px, 6vw, 80px)`, line-height 1.02, weight 600, tracking -0.04em. The lede is 19px, line-height 1.55, `var(--muted)`, max-width 560px, 20px above. The button row is 36px below with a 12px gap and holds three secondary `md` `LinkButton`s: Résumé (PDF) with `DownloadIcon` and `download`, LinkedIn, and GitHub. The bottom strip is 80px below, with padding-top 24px and a 1px top border. It uses mono 13px in `var(--muted)`, `space-between` with wrap. The credit link stays muted and turns `var(--accent)` on hover, and it is at least 44px high (`inline-flex`, centred).

Below 900px: padding 56px 0 32px, the h2 at 40px, the lede at 17px, and the button row as a three-column grid of 48px-high buttons with the short labels (`site.resume.label`, `site.links.linkedin.label`, `site.links.github.shortLabel`). Each button renders both labels in spans, and CSS shows one per breakpoint. The hidden span is `display: none`, so the accessible name always matches what is shown. Render `Footer` in the layout after `<main>`.

- [ ] **Step 4: Extend the e2e tests**

In `tests/e2e/shell.spec.ts`, extend the touch-target test to visible `a, button` inside `footer` at both viewports, and the 320px overflow test to scroll to the footer first. Add: at 390×844 the GitHub button's accessible name is `GitHub`, and at 1280×800 it is `GitHub · BAByrne`.

- [ ] **Step 5: Run the tests**

Run: `pnpm test && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome && pnpm budget`
Expected: all PASS.

- [ ] **Step 6: Commit**

Commits: `feat: add the site footer`, `test: cover the footer end to end`.

---

### Task 6: Design document, full verification and the pull request

**Files:**
- Create: `docs/design.md`
- Modify: `README.md` (link `docs/design.md` under "How it is being built")

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Write `docs/design.md`**

A written description, with no images, covering: colour tokens for both themes and what each is for, with the contrast notes from `tokens.css`; the type scale and the two font families; layout (container, gutter, section spacing, the 900px breakpoint); shape (radii, control heights, the 44px minimum); motion (durations, easing, reduced motion); theme behaviour (OS preference until chosen, the stored choice, the head script, light without JavaScript); the header, mobile menu, footer, Button and LinkButton, each with its variants and states; focus and skip-link rules. It describes only what is built or tokenised. Stage 3 and 4 pieces get one line saying they are documented when they are built. Check it against the private content notes before committing.

- [ ] **Step 2: Run every gate locally**

Run: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:build && pnpm check:links && pnpm budget && pnpm test:e2e:chrome && pnpm lighthouse && pnpm test:base-path && pnpm build`
Expected: all PASS. Lighthouse is 0.95 or better in all four categories on mobile and desktop. Paste the real output into the task report, not a summary. If Lighthouse cannot find a browser locally, point `CHROME_PATH` at an installed Chrome.

- [ ] **Step 3: Commit, then run the whole-branch review**

Commit: `docs: describe the design system`. Then run a whole-branch review against this plan and the spec, leaving `pnpm-lock.yaml` out of the diff. Fix real findings with `fix:` commits and re-run Step 2.

- [ ] **Step 4: Push and open the PR**

With Brian's go-ahead, push the branch. Open a PR titled `Stage 2: design system`. The body links this plan; lists what was built; lists each test and gate added; gives the JavaScript budget figure against the 154 kB cap and the local Lighthouse scores; states what was verified locally (Chromium) and what only CI verifies (Firefox, WebKit); and ends with the standard generated-with line. Check that the new commits show as verified on GitHub, and tell Brian if they do not.
Expected: `checks` passes. Fix real failures with `fix:` commits, never by loosening a gate.

- [ ] **Step 5: Hand to Brian**

Run `pnpm build && pnpm preview` and give Brian the PR link and `http://localhost:4173`. He reviews and merges. Do not merge on his behalf. After the merge, watch the deploy workflow and confirm that the live `github.io` page shows the header and footer with Geist, that both themes work, and that the résumé link downloads the PDF under the base path.

---

## Done when

- Brian has merged the PR with `checks` green, and the deploy and smoke jobs have passed.
- The live site shows the shell in both themes with no flash, and the résumé downloads under the base path.
- `ThemeToggle` and `MobileMenu` are the only client components. The budget is under the cap, and Lighthouse is 95+ everywhere.
- Nothing from the private reference folder except `tokens.css` is in the repo or its history.
