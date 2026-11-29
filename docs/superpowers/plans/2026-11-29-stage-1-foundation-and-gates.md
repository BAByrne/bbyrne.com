# Stage 1: Foundation and Gates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public repo with a placeholder page that is built, tested, budget-checked and deployed to GitHub Pages by CI, so every later stage has to pass gates that already exist.

**Architecture:** Next.js App Router with `output: 'export'` produces plain static files in `out/`. All gates (unit, end-to-end, accessibility, Lighthouse, JavaScript budget) run against that exported folder, locally and in GitHub Actions. A merge to `main` deploys `out/` to GitHub Pages at the project address.

**Tech Stack:** Next.js 16, React 19, TypeScript, pnpm, Vitest + Testing Library, Playwright + axe, Lighthouse CI, ESLint, Prettier, commitlint, lefthook, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-site-design.md`

## Global Constraints

- Repo: `BAByrne/bbyrne.com`, public. Default branch `main`. Stage branch `stage-1-foundation`.
- Node 22 LTS (`.nvmrc` contains `22`). pnpm through corepack, pinned in `package.json` `packageManager`.
- Use the current stable release of every dependency. Several are newer than common examples (Next 16, TypeScript 7, ESLint 10, Vitest 5, pnpm 12): read each tool's current docs before writing its config, and do not copy config from memory.
- `next.config`: `output: 'export'`, `trailingSlash: true`, `basePath` from the `PAGES_BASE_PATH` environment variable (empty when unset).
- Styling is CSS Modules plus plain CSS. No Tailwind, no CSS-in-JS.
- Conventional Commits for every commit. Keep agent co-author lines. `fix:` only for problems actually found.
- Nothing from the private design reference is ever committed. Read its private content notes before writing any copy. Never quote the excluded values in code, docs, commit messages or PR text.
- No placeholder copy or stub files for items still owed by Brian. The only copy in this stage is the placeholder page text given in Task 2.
- No analytics code in this stage.
- Local browser runs use Chromium only. GitHub Actions is the source of truth for the full checks.
- Lighthouse threshold: 0.95 in performance, accessibility, best-practices and seo.
- Creating the public repo, pushing, enabling Pages and changing branch protection are outward-facing. Confirm with Brian immediately before the first push that makes the repo public.

## Review Focus

1. **Site served under a sub-path.** On `babyrne.github.io/bbyrne.com/` every asset URL must carry the base path; a visitor expects a styled page, not a bare one with 404s. Pinned by the post-deploy smoke check in Task 6.
2. **JavaScript disabled or failed to load.** The page is static, so its content must still be readable. Pinned by an end-to-end test in Task 4.
3. **Unknown URL.** A mistyped path on Pages should show the site's own not-found page. Pinned by a build-output test in Task 2.
4. **A gate that cannot fail.** A budget script that always exits 0 protects nothing. Pinned by an over-budget fixture test in Task 5.
5. **Private material staged by mistake.** With the guard configured, a commit containing an excluded value must be refused; without it (CI, other machines) the guard must skip cleanly, not error. Pinned by tests in Task 3.

---

## File structure

| File | Responsibility |
| --- | --- |
| `app/layout.tsx` | Root layout: `<html lang="en">`, metadata title and description |
| `app/page.tsx` | Placeholder home page |
| `app/not-found.tsx` | Not-found page (exports to `out/404.html`) |
| `app/globals.css` | Minimal base styles for the placeholder |
| `next.config.ts` | Static export, trailing slash, base path |
| `tests/unit/` | Vitest tests |
| `tests/e2e/` | Playwright tests |
| `scripts/js-budget.mjs` | Measures first-party JavaScript on a page and compares to `budget.json` |
| `scripts/content-guard.mjs` | Refuses commits containing private patterns or files |
| `budget.json` | The JavaScript cap, in bytes |
| `lighthouserc.mobile.json`, `lighthouserc.desktop.json` | Lighthouse CI assertions |
| `lefthook.yml`, `commitlint.config.mjs` | Local hooks |
| `.github/workflows/checks.yml` | All gates on every PR and on `main` |
| `.github/workflows/deploy.yml` | Build and deploy `main` to Pages, then smoke-check |
| `LICENSE`, `README.md` | MIT for code with content reserved; short README (full one in stage 5) |

---

### Task 1: Toolchain, repository and first public commit

**Files:**
- Create: `.nvmrc`, `.gitignore`, `LICENSE`, `README.md`
- Existing: `docs/superpowers/specs/2026-11-29-portfolio-site-design.md`, this plan

**Interfaces:**
- Produces: a public GitHub repo with `main` containing docs only; Node 22 and pnpm available in the shell; branch `stage-1-foundation` checked out.

- [ ] **Step 1: Install the toolchain**

Run: `source ~/.nvm/nvm.sh && nvm install 22 && nvm alias default 22 && corepack enable pnpm`
Expected: `node -v` prints `v22.x`, `pnpm -v` prints a version. Every later command in this plan runs in a shell where nvm has been sourced.

- [ ] **Step 2: Re-read the spec for excluded values**

Read the spec and this plan against the private content notes. Expected: neither file quotes an excluded value or names an excluded file's contents. Fix before committing if one does.

- [ ] **Step 3: Initialise the repo and write the base files**

`git init -b main` in the project folder. `.nvmrc` contains `22`. `.gitignore` covers `node_modules`, `.next`, `out`, `coverage`, `test-results`, `playwright-report`, `.lighthouseci`, `.env*`, `.DS_Store`. `LICENSE` is the MIT text, copyright "Brian Byrne", followed by one paragraph: the MIT licence covers the code; written content, photographs and the résumé are all rights reserved. `README.md` is three short parts: one line saying what the site is, a "Status" line saying it is being built in stages, and a link to the spec.

- [ ] **Step 4: Commit the docs**

Two commits on `main`: `docs: add site design spec` (the spec), then `docs: add stage 1 plan` with `.nvmrc`, `.gitignore`, `LICENSE`, `README.md` and this plan.

- [ ] **Step 5: Confirm with Brian, then create the public repo and push**

After Brian confirms: `gh repo create BAByrne/bbyrne.com --public --source . --remote origin --push --description "Portfolio site for Brian Byrne. Built with Next.js, TypeScript and Claude Code."`
Expected: `gh repo view --json visibility -q .visibility` prints `PUBLIC`.

- [ ] **Step 6: Create the stage branch**

Run: `git switch -c stage-1-foundation`

---

### Task 2: Static Next.js app with unit tests

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `app/layout.tsx`, `app/page.tsx`, `app/not-found.tsx`, `app/globals.css`, `vitest.config.ts`, `tests/unit/setup.ts`
- Test: `tests/unit/home.test.tsx`, `tests/unit/export.test.ts`

**Interfaces:**
- Produces: scripts `pnpm dev`, `pnpm build` (writes `out/`), `pnpm typecheck`, `pnpm test` (Vitest, run once), `pnpm test:build` (Vitest tests that inspect `out/`, run after a build). Default export `Home` from `app/page.tsx`.

- [ ] **Step 1: Scaffold**

Use `pnpm create next-app` with TypeScript, App Router, ESLint, no Tailwind, no `src/` directory, import alias `@/*`, pnpm. Scaffold into a temporary folder and move the files in, since the repo folder is not empty. Delete the generated demo page content, demo images and demo styles. Set `packageManager` and `engines.node` (`>=22`) in `package.json`. Turn on `strict` and `noUncheckedIndexedAccess` in `tsconfig.json`.

- [ ] **Step 2: Add Vitest and Testing Library, then write the failing unit test**

`tests/unit/home.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import Home from '@/app/page';

test('home shows the name as the only h1', () => {
  render(<Home />);
  const headings = screen.getAllByRole('heading', { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent('Brian Byrne');
});

test('home says the new site is in progress', () => {
  render(<Home />);
  expect(screen.getByText('Senior front-end & full-stack engineer. New site in progress.')).toBeVisible();
});
```

- [ ] **Step 3: Run it and see it fail**

Run: `pnpm test`
Expected: FAIL, because the page does not render that content yet.

- [ ] **Step 4: Implement the layout and placeholder page**

`app/layout.tsx`: `<html lang="en">`, metadata title `Brian Byrne — Senior front-end & full-stack engineer`, description `Portfolio of Brian Byrne, senior front-end and full-stack engineer.` `app/page.tsx`: a `<main>` with the h1 `Brian Byrne` and the paragraph from the test. `app/globals.css`: system font stack, readable line length, colours `#121214` on `#F6F6F4`, and `#ECECEE` on `#0D0E11` under `prefers-color-scheme: dark`. No client components.

- [ ] **Step 5: Run the unit tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 6: Write the failing export test**

`tests/unit/export.test.ts`, run by `pnpm test:build` only:

```ts
import { existsSync, readFileSync } from 'node:fs';

test('export writes the home page and a not-found page', () => {
  expect(existsSync('out/index.html')).toBe(true);
  expect(existsSync('out/404.html')).toBe(true);
});

test('not-found page links back to the home page', () => {
  const html = readFileSync('out/404.html', 'utf8');
  expect(html).toContain('Page not found');
  expect(html).toMatch(/<a[^>]+href="\/"/);
});
```

- [ ] **Step 7: Configure static export and add the not-found page**

`next.config.ts`: `output: 'export'`, `trailingSlash: true`, `basePath: process.env.PAGES_BASE_PATH || ''`. `app/not-found.tsx`: h1 `Page not found` and a link to the home page using `next/link` so the base path is applied.

- [ ] **Step 8: Build and run the export test**

Run: `pnpm build && pnpm test:build`
Expected: PASS. Then run `PAGES_BASE_PATH=/bbyrne.com pnpm build` and confirm `out/index.html` references `/bbyrne.com/_next/`. Rebuild without the variable afterwards.

- [ ] **Step 9: Commit**

Commits: `chore: scaffold Next.js app with TypeScript and pnpm`, `test: add Vitest and Testing Library`, `build: configure static export for GitHub Pages`.

---

### Task 3: Lint, format, commit hooks and the content guard

**Files:**
- Create: `eslint.config.mjs` (adjust the scaffolded one), `.prettierrc.json`, `.prettierignore`, `commitlint.config.mjs`, `lefthook.yml`, `scripts/content-guard.mjs`
- Test: `tests/unit/content-guard.test.ts`
- Modify: `package.json` (scripts)

**Interfaces:**
- Produces: scripts `pnpm lint` (ESLint, zero warnings allowed), `pnpm format:check`, `pnpm format`. `scripts/content-guard.mjs` exports `checkContent(files: { path: string; bytes: Buffer }[], rules: { patterns: string[]; sha256: string[] }): { path: string; reason: string }[]` and, run as a script, checks staged files against the rules file named by `CONTENT_GUARD_RULES`.

- [ ] **Step 1: Configure ESLint and Prettier**

ESLint: Next's recommended config including core web vitals and TypeScript rules, plus `jsx-a11y` recommended if Next's config does not already include it. Prettier: single quotes, defaults otherwise. Run `pnpm format` once.
Expected: `pnpm lint && pnpm format:check && pnpm typecheck` all pass.

- [ ] **Step 2: Write the failing content-guard tests**

```ts
import { createHash } from 'node:crypto';
import { checkContent } from '../../scripts/content-guard.mjs';

const file = (path: string, text: string) => ({ path, bytes: Buffer.from(text) });

test('flags a file containing a private pattern, case-insensitively', () => {
  const hits = checkContent([file('content/a.ts', 'about Secret Thing here')], { patterns: ['secret thing'], sha256: [] });
  expect(hits).toEqual([{ path: 'content/a.ts', reason: 'matches private pattern #1' }]);
});

test('flags a file whose hash is on the private list', () => {
  const f = file('public/x.webp', 'binary');
  const sha = createHash('sha256').update(f.bytes).digest('hex');
  expect(checkContent([f], { patterns: [], sha256: [sha] })).toEqual([{ path: 'public/x.webp', reason: 'is a private file' }]);
});

test('passes clean files', () => {
  expect(checkContent([file('a.ts', 'hello')], { patterns: ['secret'], sha256: [] })).toEqual([]);
});
```

The reason text names the pattern by number, never by value, so hook output cannot leak it.

- [ ] **Step 3: Run and see them fail**

Run: `pnpm test`
Expected: FAIL, module not found.

- [ ] **Step 4: Implement `checkContent` and the script entry**

Script behaviour: if `CONTENT_GUARD_RULES` is unset or the file does not exist, print `content guard: no rules file, skipping` and exit 0. Otherwise read the JSON rules (`{ "patterns": [], "sha256": [] }`), read every staged file from the git index, print each hit and exit 1 if there are any.

- [ ] **Step 5: Run the tests**

Run: `pnpm test`
Expected: PASS. Also run `node scripts/content-guard.mjs` with the variable unset. Expected: the skip message and exit code 0.

- [ ] **Step 6: Write the private rules file, outside the repo**

Create a rules file outside the repo from the private content notes: one pattern per excluded value, and the SHA-256 of each excluded image. This file is never committed.

- [ ] **Step 7: Add commitlint and lefthook**

`commitlint.config.mjs` extends the conventional config. `lefthook.yml`: `commit-msg` runs commitlint; `pre-commit` runs Prettier check and ESLint on staged files, and the content guard with `CONTENT_GUARD_RULES` defaulting to the path from Step 6; `pre-push` runs `pnpm typecheck` and `pnpm test`. Install hooks through a `prepare` script.

- [ ] **Step 8: Prove the hooks refuse bad input**

Run: `echo "updated stuff" | pnpm exec commitlint`
Expected: non-zero exit.
Then stage a scratch file containing one pattern from the rules file and run `git commit`. Expected: refused by the content guard. Unstage and delete the scratch file.

- [ ] **Step 9: Commit**

Commits: `build: add ESLint, Prettier and strict TypeScript config`, `build: enforce Conventional Commits with commitlint`, `build: add content guard for private material`.

---

### Task 4: End-to-end and accessibility tests

**Files:**
- Create: `playwright.config.ts`
- Test: `tests/e2e/home.spec.ts`, `tests/e2e/a11y.spec.ts`
- Modify: `package.json` (scripts), `vitest.config.ts` (exclude `tests/e2e`)

**Interfaces:**
- Consumes: `pnpm build` output in `out/`.
- Produces: script `pnpm test:e2e`. Playwright serves `out/` on `http://localhost:4173` using a static file server dev dependency. Projects: Chromium always; Firefox and WebKit added when `process.env.CI` is set. `tests/e2e/a11y.spec.ts` exports nothing but holds the list `PAGES = ['/']` that later stages extend.

- [ ] **Step 1: Write the failing tests**

`tests/e2e/home.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('home renders the placeholder', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Brian Byrne — Senior front-end & full-stack engineer');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brian Byrne');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('content is still readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brian Byrne');
  });
});
```

`tests/e2e/a11y.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/'];

for (const path of PAGES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`axe: ${path} in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}
```

- [ ] **Step 2: Install Playwright and Chromium, run, and see the tests fail for the right reason**

Run: `pnpm exec playwright install chromium && pnpm test:e2e` before writing `playwright.config.ts`'s web server.
Expected: FAIL, connection refused. If the browser will not launch, stop and report it; do not work around it silently.

- [ ] **Step 3: Configure the web server and projects in `playwright.config.ts`**

`baseURL` `http://localhost:4173`, `webServer` serving `out/`, `reuseExistingServer` off in CI, `forbidOnly` in CI, one retry in CI.

- [ ] **Step 4: Build and run**

Run: `pnpm build && pnpm test:e2e`
Expected: PASS, 5 tests in Chromium.

- [ ] **Step 5: Commit**

Commit: `test(e2e): add Playwright smoke and axe accessibility tests`

---

### Task 5: JavaScript budget, client-component allowlist and Lighthouse CI

**Files:**
- Create: `scripts/js-budget.mjs`, `budget.json`, `lighthouserc.mobile.json`, `lighthouserc.desktop.json`
- Test: `tests/unit/js-budget.test.ts`, `tests/unit/client-components.test.ts`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: `out/`.
- Produces: `scripts/js-budget.mjs` exports `measurePage(outDir: string, htmlPath: string): number` (total gzip bytes of every same-origin script the HTML file references) and `checkBudget(sizes: Record<string, number>, capBytes: number): { page: string; bytes: number; over: boolean }[]`. Script `pnpm budget` exits 1 when any page is over. `budget.json` is `{ "capBytes": number, "pages": ["index.html"] }`. Scripts `pnpm lighthouse` runs both Lighthouse configs. `tests/unit/client-components.test.ts` holds the constant `ALLOWED_CLIENT_COMPONENTS: string[]`, which later stages extend one file at a time.

- [ ] **Step 1: Write the failing budget tests**

```ts
import { checkBudget } from '../../scripts/js-budget.mjs';

test('reports a page over the cap', () => {
  expect(checkBudget({ 'index.html': 2001 }, 2000)).toEqual([{ page: 'index.html', bytes: 2001, over: true }]);
});

test('passes a page at the cap', () => {
  expect(checkBudget({ 'index.html': 2000 }, 2000)).toEqual([{ page: 'index.html', bytes: 2000, over: false }]);
});
```

Add one more test that builds a temporary folder holding an HTML file referencing two local scripts and one `https://` script, and asserts `measurePage` returns the gzip size of the two local files only.

- [ ] **Step 2: Run and see them fail**

Run: `pnpm test`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `measurePage`, `checkBudget` and the script entry**

The script prints one line per page (`index.html  98.4 kB / 115.0 kB`) and exits 1 if any page is over.

- [ ] **Step 4: Set the cap from a measurement**

Run `pnpm build && pnpm budget` with a very high temporary cap to read the placeholder page's size. Set `capBytes` to that size plus 15,000, rounded up to the next 1,000. Record the measured baseline and the date in the commit message body.

- [ ] **Step 5: Write the client-component allowlist test**

```ts
const ALLOWED_CLIENT_COMPONENTS: string[] = [];

test('only allowlisted files are client components', () => {
  expect(findClientComponents(['app', 'components'])).toEqual(ALLOWED_CLIENT_COMPONENTS);
});
```

`findClientComponents(dirs: string[]): string[]` lives in the test file. It returns the sorted, repo-relative paths of `.ts` and `.tsx` files whose first statement is the `'use client'` directive, skipping directories that do not exist.
Run: `pnpm test`. Expected: PASS with an empty list. Then add `'use client'` to `app/page.tsx` temporarily. Expected: FAIL naming that file. Revert.

- [ ] **Step 6: Add Lighthouse CI**

Both configs: `staticDistDir` `./out`, URL list `["/"]`, 3 runs, assertions requiring a minimum score of 0.95 for `categories:performance`, `categories:accessibility`, `categories:best-practices` and `categories:seo`, upload target `filesystem` into `.lighthouseci/`. The mobile config uses Lighthouse's default mobile emulation; the desktop config uses the desktop preset. Reports are never uploaded to public storage.

- [ ] **Step 7: Run Lighthouse locally**

Run: `pnpm build && CHROME_PATH="$(node -e "console.log(require('@playwright/test').chromium.executablePath())")" pnpm lighthouse`
Expected: all eight assertions pass. If Lighthouse cannot run locally, note it and rely on CI in Task 6; do not lower a threshold.

- [ ] **Step 8: Commit**

Commits: `ci: add JavaScript budget and client-component allowlist`, `ci: add Lighthouse CI with performance budgets`.

---

### Task 6: CI, deployment and the pull request

**Files:**
- Create: `.github/workflows/checks.yml`, `.github/workflows/deploy.yml`
- Modify: `README.md` (add the live address and the list of commands)

**Interfaces:**
- Consumes: every `pnpm` script from Tasks 2–5.
- Produces: a required status check named `checks`; the live site at `https://babyrne.github.io/bbyrne.com/`.

- [ ] **Step 1: Write `checks.yml`**

Triggers: `pull_request`, and `push` to `main`. One job named `checks` on `ubuntu-latest`, Node from `.nvmrc`, pnpm through corepack with the store cached. Steps in order: install with a frozen lockfile, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, commitlint over the PR's commits (pull requests only), `pnpm build`, `pnpm test:build`, `pnpm budget`, install Playwright browsers with system dependencies, `pnpm test:e2e`, `pnpm lighthouse`. Upload the Playwright report and `.lighthouseci/` as artifacts, always. Permissions: `contents: read`. Use the current major version of each official action.

- [ ] **Step 2: Write `deploy.yml`**

Trigger: `push` to `main`, plus manual dispatch. Concurrency group `pages`, do not cancel in progress. Build job: `actions/configure-pages`, then `pnpm build` with `PAGES_BASE_PATH` set from that action's `base_path` output, then upload `out/` as the Pages artifact. Deploy job: `actions/deploy-pages` with `pages: write` and `id-token: write`, environment `github-pages`. Smoke job after deploy: fetch the deployed page URL and require HTTP 200 and the text `Brian Byrne`; extract the first `_next/static` script URL from the HTML and require HTTP 200 for it. Using the action's output means the base path becomes empty by itself once the custom domain is set in stage 5.

- [ ] **Step 3: Update the README and commit**

Add the live address and the commands `pnpm dev`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm budget`, `pnpm lighthouse`.
Commits: `ci: add checks workflow`, `ci: deploy to GitHub Pages via Actions`, `docs: add commands and live address to README`. Dependabot is added in stage 5, as the spec says, so its PRs do not interrupt the build.

- [ ] **Step 4: Enable Pages and open the PR**

Run: `gh api -X POST repos/BAByrne/bbyrne.com/pages -f build_type=workflow`
Push the branch and open a PR titled `Stage 1: foundation and quality gates`. The body links this plan, lists each gate with the command that runs it, states what was verified locally and what only CI verified, and ends with the standard generated-with line.
Expected: the `checks` job passes on the PR. Fix real failures with `fix:` commits; never by loosening a gate.

- [ ] **Step 5: Hand to Brian for review**

Serve the branch build for Brian: `pnpm build && pnpm exec serve out -l 4173` (or the server chosen in Task 4), and give him the PR link. He reviews, comments and merges. Do not merge on his behalf.

- [ ] **Step 6: After the merge, verify the deployment**

Run: `gh run watch` on the deploy workflow.
Expected: build, deploy and smoke jobs pass, and `https://babyrne.github.io/bbyrne.com/` shows the placeholder with styles applied.

- [ ] **Step 7: Protect `main`**

With Brian's go-ahead, protect `main` so changes arrive by pull request with the `checks` status passing. Stage plans are committed on their stage branch from now on.

---

## Done when

- The PR is merged by Brian with `checks` green.
- The placeholder is live at the `github.io` address and the smoke job passed.
- `main` is protected.
- Nothing from the private reference folder is in the repo or its history.
