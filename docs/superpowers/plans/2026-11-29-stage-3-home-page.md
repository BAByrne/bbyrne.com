# Stage 3: Home Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The real home page, replacing the placeholder: hero, selected work, impact, about and skills, the footer's email split button, entrance and hover motion, and an image pipeline that keeps every image sharp. All copy is approved by Brian before it is committed.

**Architecture:** Copy lives in typed files under `content/`: `site.ts` (hero, section headings, about, email), `projects.ts`, `stats.ts`, `skills.ts` and `images.ts`. Each section is a server component in `components/` that reads its content file and has its own CSS Module. `app/page.tsx` stacks the sections in order. `scripts/images.ts` uses `sharp` to turn committed source images in `assets/images/` into AVIF and WebP variants in `public/images/` (git-ignored) before every build, and a `Picture` component renders them with explicit dimensions, lazy loading and base-path-safe `srcset`s. `EmailButton` is the only new client component.

**Tech Stack:** Next.js 16 (App Router, static export), React 19, TypeScript, CSS Modules, `sharp`, Vitest + Testing Library, Playwright + axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-site-design.md`

## Global Constraints

- Branch `stage-3-home-page`. One PR. This plan is committed on the branch before Task 1.
- **Copy gate.** No employer-related copy is written into the repo until Brian has approved it in the session (Task 1). Task 2 copies the approved text word for word. No subagent writes employer copy from scratch, and nothing unapproved is committed. The review file lives outside the repo and is never published.
- Content rules from the spec apply everywhere: "thousands of firms" (never a number), "16,000+ users", "~7,500 reports generated in the first year" with no qualifying clause, "3–4 wks, from assignment to v1 in production". The design's work card 02 is not used at all; Live Tail replaces it. Impact stats are as designed. Site copy and the résumé agree wherever they state the same fact.
- **The home city appears at most once on the site** (Brian's decision, 2026-11-29). The design names it in the hero pill, the About bio, the portrait caption and the About facts. The copy review picks the one place it stays and rewrites or drops the others. The footer credit stays as built in stage 2.
- The featured card shows only the Business Insider image: a framed thumbnail 300 CSS px wide (the 600px source is exactly 2x), linking to the article, captioned "Source: Business Insider". The design's report screenshots are never used or committed.
- **Amended 2026-11-29 (Brian):** the featured card instead shows the cleared Cite Check Report screenshot at the design's size (see the spec's content rules). Task 6b made the change.
- The case study page does not exist until stage 4, so the featured card has no case-study link yet. Stage 4 adds it. No link points at a page that does not exist.
- Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Do not use `next/image`: a static export has no image optimiser, and the pipeline here replaces it.
- Run every command with Node 22 active (`.nvmrc`). Locally, browser tests run with `pnpm test:e2e:chrome`. CI runs Chromium, Firefox and WebKit, and it is the source of truth.
- Keep the deliberate version pins (ESLint `^9`, TypeScript `~6.0.3`, `@types/node` `^22`). `pnpm install` must stay free of peer-dependency warnings. `sharp` is added at the version Next already resolves (`0.35.x`).
- Styling is CSS Modules plus `styles/tokens.css` and `styles/globals.css`. No inline `style` props. Exact values come from the design's home page markup (desktop and 390px mobile). The mobile mock supplies small-screen layout choices only; there is one set of copy for all widths.
- `@media (max-width: 899px)` is the one layout breakpoint, written as a literal.
- Components never hard-code copy. Server components by default. `EmailButton` takes its strings as props, so no content module is bundled into client JavaScript, and it is added to `ALLOWED_CLIENT_COMPONENTS` in the commit that creates it, with its reason.
- Every root-relative URL goes through `next/link` or `withBasePath`, including every `src` and `srcset` candidate. Section links stay plain `<a href={withBasePath('/#…')}>`. Section ids: `top` (hero), `work`, `impact`, `about`, `skills`. `contact` stays on the footer.
- Motion is CSS only and animates only `opacity` and `transform`. Under `prefers-reduced-motion: reduce`, the entrance animation is `none` (a zero duration alone would still hold staggered items hidden for their delay) and hover transforms are `none`.
- Every `<img>` has explicit `width` and `height`, an `alt`, `loading="lazy"` and `decoding="async"`. No image is upscaled: the pipeline refuses a variant wider than its source.
- Never loosen a gate or threshold: Lighthouse 0.95 in every category, JavaScript cap `154000` bytes in `budget.json`, axe clean in both themes.
- Nothing from the private design reference is committed except the square headshot, copied byte for byte. The portrait source is a 1024×1280 crop of Brian's original photo, cut to the design's framing with all metadata removed, kept outside the repo until Task 3 commits it. Plans, docs, commit messages, comments and PR text never mention the local machine, local paths, domain or DNS details, or repository security settings.
- Conventional Commits. Keep agent co-author lines. Use `fix:` only for problems actually found. Check every commit message before committing: history is not rewritten in this repo.

## Review Focus

1. **Reduced motion.** With `prefers-reduced-motion: reduce`, every hero item is fully visible at first paint (no animation, not even a zero-length one with a delay), and hovering a link or the featured card moves nothing. Pinned by e2e tests in Tasks 5 and 6.
2. **Entrance motion and axe.** axe measures contrast through `opacity`, so a check that runs mid-entrance reports false contrast failures, or misses real ones. The a11y helper waits for every animation to finish before running axe. Pinned in Task 5.
3. **Clipboard unavailable or refused** (insecure context, denied permission, old browser). The copy button must not claim "Copied". It announces a failure that includes the address, and the `mailto:` half still works. Repeated clicks restart the 2-second timer, and the same announcement twice is still announced. Pinned by unit tests in Task 4.
4. **Narrow and wide screens.** At 320px nothing scrolls sideways (long stat values, the hero buttons, the email button, the 300px thumbnail). At 1440px and every width down to 320px, each impact number stays on one line inside its card. Pinned by e2e tests in Tasks 5–7.
5. **High-density screens.** At device pixel ratio 2, every image's natural width is at least 1.95x its rendered width, and no image is stretched: natural and rendered aspect ratios match. Pinned by an e2e test in Task 8.

---

## File structure

| File | Responsibility |
| --- | --- |
| `content/site.ts` | Adds `hero`, `work`, `impact`, `about`, `skills` headings and copy, and `email` (Task 4); removes `placeholder` |
| `content/projects.ts` | `Project` type and the four work cards, in order |
| `content/stats.ts` | `Stat` type and the four impact stats |
| `content/skills.ts` | `SkillGroup` type and the five skill groups |
| `content/images.ts` | `SiteImage` type and the three images: source file, dimensions, variant widths, `sizes`, alt text |
| `assets/images/` | Committed source images: both headshots and the Business Insider screenshot |
| `scripts/images.ts` | `generateImages()`: AVIF and WebP variants into `public/images/`; CLI run before `next build` and `next dev` |
| `components/Picture.tsx` | `<picture>` with AVIF and WebP sources, optional small-screen art direction |
| `components/icons.tsx` | Adds arrow, mail, copy and check icons; `DownloadIcon` gains a size |
| `components/Arrow.tsx` + `.module.css` | Inline arrow icon with the hover nudge |
| `components/Button.tsx` | `className` prop on `Button` and `LinkButton` |
| `components/EmailButton.tsx` + `.module.css` | Client: the `mailto:` and copy split button |
| `components/Footer.tsx` + `.module.css` | Gains `EmailButton`; moves off `.actions a` onto `className` |
| `components/Hero.tsx` + `.module.css` | Pill, h1, lede, buttons, strip, entrance motion |
| `components/WorkCard.tsx` + `.module.css`, `components/Work.tsx` + `.module.css` | One card (featured, half or wide); the section and grid |
| `components/Impact.tsx` + `.module.css` | Section and the four stat cards |
| `components/About.tsx` + `.module.css` | Portrait figure, bio, facts |
| `components/Skills.tsx` + `.module.css` | Five groups |
| `app/page.tsx` | Hero, Work, Impact, About, Skills; `app/page.module.css` is deleted |
| `docs/design.md` | Documents the sections, cards, motion, images and the email button |

---

### Task 1: Copy review (controller only, gated, no commit)

The controller does this task itself. No subagent and no repo file.

- [x] **Step 1: Portrait source.** Done while the plan was being reviewed. Brian supplied a wider original, and a 1024×1280 crop matching the design's framing, with metadata removed, is ready outside the repo for Task 3.

- [ ] **Step 2: Extract the résumé's text** from `public/brian-byrne-resume.pdf`, to check every claim against it.

- [ ] **Step 3: Draft the review file** outside the repo, at the private path in the shared local context. One table row per piece of copy, four columns: section; the design's text, with excluded values described rather than quoted; the proposed text; the source or rule applied (a résumé line, a content-rules row, or a private-notes item). Rows:
  - **Hero:** availability status and detail (the pill on desktop; on mobile the status stays in the pill and the detail moves under the lede, as in the mock), h1 and its muted tail, lede, the three strip entries (label, name, muted detail), the four button labels.
  - **Work, per card:** number, org line, badge (featured only), title, Problem, Built, Outcome, tags, link labels. Live Tail is drafted fresh from the résumé facts the spec lists. If a public, citable line about CloudWatch's scale is found, a context row for the Log Group Selector card with its source URL. It must not read as Brian's result. If no suitable source is found, there is no row.
  - **Featured figure:** Business Insider thumbnail alt text (it is also the thumbnail link's name), caption.
  - **Impact, per stat:** label, value, unit, caption.
  - **About:** both paragraphs, the portrait caption's two halves, the three facts (label and value), headshot alt text.
  - **Skills:** the five group titles and every item with its muted detail.
  - **Section text:** section headings and the "problem → build → outcome" kicker.

  Apply: the content rules, the city at most once, nothing from the design's card 02, and agreement with the résumé.

- [ ] **Step 4: Offer Brian an early look, once.** Before he approves, the controller can build locally from uncommitted content files so he sees the copy in place at `localhost:4173`. That costs one build. Do it only if he says yes, and delete those files afterwards.

- [ ] **Step 5: Show the table in the session and iterate until Brian approves it.** This is a hard gate: Task 2 does not start until he has approved every row.

---

### Task 2: Content files

**Files:**
- Create: `content/projects.ts`, `content/stats.ts`, `content/skills.ts`
- Modify: `content/site.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces (all `as const`, copy word for word from the approved review file):
  - `content/projects.ts`: `type ProjectLink = { label: string; href: string }`; `type Project = { id: string; number: string; org: string; badge?: string; title: string; problem: string; built: string; outcome: string; tags: readonly string[]; links: readonly ProjectLink[]; layout: 'featured' | 'half' | 'wide'; context?: { text: string; sourceLabel: string; sourceHref: string } }`; `projects: readonly Project[]`. Ids in order: `cite-check-report`, `live-tail`, `log-group-selector`, `vieux-component-library`. Layouts in order: `featured`, `half`, `half`, `wide`. `context` exists only on the Log Group Selector card, and only if Task 1 approved it.
  - `content/stats.ts`: `type Stat = { label: string; value: string; unit?: string; caption: string }`; `stats: readonly Stat[]`, four entries.
  - `content/skills.ts`: `type Skill = { name: string; detail?: string }`; `type SkillGroup = { title: string; skills: readonly Skill[] }`; `skillGroups: readonly SkillGroup[]`, five entries.
  - `content/site.ts` gains: `hero: { status: string; detail: string; title: string; titleMuted: string; lede: string; resumeLabel: string; strip: readonly { label: string; name: string; detail: string }[] }`; `work: { heading: string; kicker: string; rows: { problem: string; built: string; outcome: string }; businessInsider: { href: string; caption: string } }`; `impact: { heading: string }`; `about: { heading: string; paragraphs: readonly [string, string]; caption: readonly [string, string]; facts: readonly { label: string; value: string }[] }`; `skills: { heading: string }`. `placeholder` is removed in Task 5, when the page stops using it.

- [ ] **Step 1: Write the failing tests**

`tests/unit/content.test.ts`:
- `projects.map(p => p.id)` equals the four ids in order, and `projects.map(p => p.layout)` equals `['featured', 'half', 'half', 'wide']`. Numbers are `'01'`–`'04'`.
- Every project has non-empty `title`, `problem`, `built` and `outcome`. Every link `href` is `https://…`. Only the first project has a `badge`.
- `stats` has 4 entries and `skillGroups` has 5, with titles `['Front end', 'Back end & integrations', 'Cloud, DevOps & quality', 'AI engineering', 'Design']`.
- **Firm count rule:** no string anywhere in `site`, `projects`, `stats` or `skillGroups` (walk the objects) matches `/\d[\d,.]*\s*k?\+?\s+(law\s+)?firms/i`.
- `site.work.businessInsider.href` starts with `https://www.businessinsider.com/`.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL, because the modules do not exist.

- [ ] **Step 3: Write the content files from the review file**

Copy every approved string exactly. Apostrophes, dashes, arrows and the `~` and `+` signs match the review file character for character.

- [ ] **Step 4: Run the tests**

Run: `pnpm test && pnpm typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

Commit: `feat: add the home page content`. The reviewer for this task checks each content string against the review file line by line, and reports any difference as a blocking finding.

---

### Task 3: Image pipeline and `Picture`

**Files:**
- Create: `assets/images/headshot-portrait.webp`, `assets/images/headshot.webp`, `assets/images/business-insider-cite-check.webp`, `content/images.ts`, `scripts/images.ts`, `components/Picture.tsx`
- Modify: `package.json` (add `sharp` as a dev dependency; scripts), `pnpm-workspace.yaml` (only if `sharp` needs its build allowed; see Step 3), `.gitignore`, `tsconfig.json` (`allowImportingTsExtensions`), `README.md` (commands)
- Test: `tests/unit/images.test.ts`, `tests/unit/Picture.test.tsx`, `tests/unit/export.test.ts`

**Interfaces:**
- Produces:
  - `content/images.ts`: `type SiteImage = { id: string; file: string; width: number; height: number; widths: readonly [number, number]; sizes: string; alt: string }`; `images = { portrait, headshot, businessInsider }` (`as const satisfies Record<string, SiteImage>`). Values: `portrait` = `headshot-portrait.webp`, 1024×1280, widths `[380, 760]`, sizes `'380px'`. `headshot` = `headshot.webp`, 480×480, widths `[88, 176]`, sizes `'88px'`. `businessInsider` = `business-insider-cite-check.webp`, 600×364, widths `[300, 600]`, sizes `'300px'`. `alt` comes from the approved review file.
  - `imageUrl(image: SiteImage, width: number, format: 'avif' | 'webp'): string`, from `content/images.ts`, returns `/images/${id}-${width}.${format}` (root-relative, before the base path).
  - `generateImages(list: readonly SiteImage[], dirs: { sourceDir: string; outDir: string }): Promise<string[]>` from `scripts/images.ts`. It writes every width in both formats and returns the paths it wrote. It throws `images: <id> asks for <w>px but its source is <source>px wide` for any width above the source width, and `images: <id> is <w>×<h>, expected <width>×<height>` when the source's real size differs from the config. It skips a variant whose output is newer than its source.
  - CLI: `node scripts/images.ts` reads `assets/images/` and writes `public/images/`.
  - `Picture(props: { image: SiteImage; small?: SiteImage; className?: string })` (server). It renders `<picture>`. If `small` is set, its AVIF and WebP `<source>`s come first, with `media="(max-width: 899px)"` and their own `width`/`height`. Then the main AVIF and WebP sources, then `<img src={webp at widths[0]} width height alt loading="lazy" decoding="async">`. Every `srcset` uses `w` descriptors and goes through `withBasePath`.

- [ ] **Step 1: Write the failing tests**

`tests/unit/images.test.ts` (start with `// @vitest-environment node`). Fixtures are made with `sharp` in a temp directory, as `js-budget.test.ts` does:
- For a 400×200 fixture with widths `[100, 200]`, `generateImages` writes `x-100.avif`, `x-100.webp`, `x-200.avif`, `x-200.webp`. `sharp(file).metadata()` gives widths 100 and 200, heights 50 and 100, and formats `heif` (AVIF) and `webp`.
- Widths `[100, 500]` on that fixture reject with the "asks for 500px" message.
- A config of 400×300 for the 400×200 file rejects with the "expected" message.
- A second run writes nothing (returns `[]`).
- For each entry in `images`, the real file in `assets/images/` matches its configured `width` and `height`, and `widths[1]` is at most `width`.

`tests/unit/Picture.test.tsx`, with `vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/bbyrne.com')`:
- `<Picture image={images.businessInsider} />` renders an AVIF source before a WebP source. The AVIF `srcset` is `/bbyrne.com/images/businessInsider-300.avif 300w, /bbyrne.com/images/businessInsider-600.avif 600w` (use the real `id`). `sizes` is `300px`.
- The img has `width="600"`, `height="364"`, the configured alt, `loading="lazy"` and `decoding="async"`.
- With `small={images.headshot}`, the first two sources have `media="(max-width: 899px)"` with `width="480"` and `height="480"`, and the main sources have no `media`.

Add to `tests/unit/export.test.ts`: every `<img` in `out/index.html` has `width`, `height`, `alt`, `loading="lazy"` and `decoding="async"`. This passes with no images now, and binds once Task 6 adds one.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL, because the modules do not exist.

- [ ] **Step 3: Implement**

Copy into `assets/images/`, byte for byte: the square headshot from the design reference, the prepared portrait crop, and the Business Insider screenshot (both at the locations in the shared local context). Run `pnpm add -D sharp@<the version Next resolves>`. It is already installed as a Next dependency, so this only makes the dependency explicit. `sharp` ships prebuilt binaries, so it should load without its install script. Keep `allowBuilds: sharp: false` unless `node -e "require('sharp')"` fails after install. If it does fail, report that before changing the setting. Add `allowImportingTsExtensions: true` to `tsconfig.json`, so `scripts/images.ts` can import `../content/images.ts` the way Node's type stripping requires. Run the script with plain `node` (Node 22 strips types). If Node prints a module-type warning, resolve it rather than leaving it.

Scripts: `"images": "node scripts/images.ts"`; `"build": "pnpm images && next build"`; `"dev": "pnpm images && next dev"`; `"test:base-path": "PAGES_BASE_PATH=/bbyrne.com pnpm build && node scripts/check-links.mjs /bbyrne.com"`. Add `public/images/` to `.gitignore`. Add `pnpm images` to the README command list.

- [ ] **Step 4: Run the tests and a real build**

Run: `pnpm test && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && ls public/images`
Expected: all PASS, and `public/images` holds 12 files (3 images × 2 widths × 2 formats). Re-run the content guard on the staged images.

- [ ] **Step 5: Commit**

Commits: `feat: generate AVIF and WebP image variants with sharp`, `feat: add the Picture component`.

---

### Task 4: Icons, `LinkButton` `className`, and the email split button

**Files:**
- Create: `components/Arrow.tsx`, `components/Arrow.module.css`, `components/EmailButton.tsx`, `components/EmailButton.module.css`
- Modify: `components/icons.tsx`, `components/Button.tsx`, `components/Footer.tsx`, `components/Footer.module.css`, `content/site.ts`, `tests/unit/client-components.test.ts`, `tests/e2e/shell.spec.ts`
- Test: `tests/unit/EmailButton.test.tsx`, `tests/unit/Button.test.tsx`, `tests/unit/Footer.test.tsx`

**Interfaces:**
- Produces:
  - `icons.tsx`: `DownloadIcon(props: { size?: 16 | 18 })` (default 16); `ArrowRightIcon`, `ArrowUpRightIcon` (16px, stroke 2); `MailIcon` (18px, stroke 2); `CopyIcon` (17px, stroke 2); `CheckIcon` (17px, stroke 2.2). Paths come from the design's SVGs.
  - `Arrow(props: { direction: 'right' | 'up-right' })` from `components/Arrow.tsx`. It renders the icon in a span that nudges `translate(2px, -2px)` when an ancestor `a` is hovered, over `var(--dur-hover)`, and not at all under reduced motion.
  - `Button` and `LinkButton` take `className?: string`, appended to their own classes.
  - `site.email = { address: 'me@bbyrne.com', href: 'mailto:me@bbyrne.com', shortLabel: 'Email', copyLabel: 'Copy email address', copied: 'Copied', copiedAnnouncement: 'Email address copied', failedAnnouncement: "Couldn't copy. The address is me@bbyrne.com." }`.
  - `EmailButton(props: { address: string; href: string; copyLabel: string; copied: string; copiedAnnouncement: string; failedAnnouncement: string })` (client).

- [ ] **Step 1: Write the failing tests**

`tests/unit/EmailButton.test.tsx`, with fake timers and a stubbed `navigator.clipboard`:
- A link named `me@bbyrne.com` has `href="mailto:me@bbyrne.com"`. A button is named `Copy email address`.
- Click with `writeText` resolving: `writeText` was called with the address, the text `Copied` is visible, and the `status` live region (`aria-live="polite"`) reads `Email address copied`. After 2000ms, `Copied` is gone and the region is empty.
- Click, advance 1500ms, click again, advance 1500ms: `Copied` still shows. It clears 2000ms after the second click.
- `writeText` rejecting: no `Copied`, and the region reads the failure text.
- `navigator.clipboard` undefined: the same failure result, and nothing throws.
- Two successful copies in a row: the region is emptied before the text is set again, so the second copy is announced. Assert that the region passes through `''` between them.
- Unmounting during the 2 seconds leaves no pending timer (`vi.getTimerCount()` is 0).

`tests/unit/Button.test.tsx`: a `className` passed to `LinkButton` and to `Button` is present alongside the variant class.

`tests/unit/Footer.test.tsx`: the footer contains the `mailto:` link and the copy button, before the Résumé link.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test`
Expected: FAIL.

- [ ] **Step 3: Implement**

`EmailButton` markup and values from the design's footer: an `inline-flex` pill 52px high with an `var(--accent)` background and `var(--on-accent)` text. The `<a>` half holds `MailIcon` and the address, with padding `0 18px 0 24px`, 16px/500 text, and a left-rounded pill. A 1px `currentColor` divider at 0.35 opacity (`aria-hidden`), inset 12px top and bottom. The `<button type="button">` half has `aria-label` and `title` set to `copyLabel`, `min-width: 52px`, padding `0 18px 0 14px`, a right-rounded pill, and 14px/500 text. It shows `CopyIcon`, or `CheckIcon` plus the `copied` text for 2 seconds. A visually hidden `<span role="status" aria-live="polite">` sits after it. Hover on either half overlays `rgba(255,255,255,.14)` (light) or `rgba(0,0,0,.12)` (dark, via `:global(.dark)`) over `var(--dur-hover)`. The `<a>` keeps `var(--on-accent)` on hover. Focus on either half is `outline: 2px solid var(--ink); outline-offset: -4px`.

Progressive enhancement: the copy button and the divider are hidden unless `:global(.js)` is present. Without JavaScript the `<a>` half is a full pill.

Copy logic: `navigator.clipboard?.writeText(address)`, awaited inside `try/catch`. A failure sets the failure announcement and never shows `copied`. Each click clears the pending timer. The live region is set to `''`, then to the message on the next animation frame. The timer is cleared on unmount.

Add `'components/EmailButton.tsx'` to `ALLOWED_CLIENT_COMPONENTS` in the same commit. Reason, in a comment: it copies the email address and announces the result.

Footer: `EmailButton` first in `.actions`, with props from `site.email`. Give `LinkButton` its `className` prop and move the footer's mobile button sizing from `.actions a` onto a class passed to each `LinkButton`. Below 900px, `.actions` is a three-column grid and `EmailButton` spans all three columns at full width, with the `<a>` half growing. The copy half stays on phones: it is the fallback when no mail app is set up. (The mobile mock shows only the `mailto:` button. Brian reviews this in the PR.)

- [ ] **Step 4: Extend the e2e tests**

In `tests/e2e/shell.spec.ts`, the footer touch-target count becomes 6 at both viewports (email link, copy button, Résumé, LinkedIn, GitHub, credit). Add:
- **Copy works:** at 1280×800, grant `clipboard-read` and `clipboard-write` (Chromium only; skip the clipboard read in other browsers with a reason), click the copy button after `hydrated`. `Copied` shows, the clipboard holds the address, and after 2.5s `Copied` is gone.
- **No JavaScript:** the `mailto:` link is visible and the copy button is hidden.
- **320px:** no horizontal scroll with the footer in view (the existing test covers it once the button is in place).

- [ ] **Step 5: Run the tests**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm check:links && pnpm test:e2e:chrome && pnpm budget`
Expected: all PASS. Record the budget figure.

- [ ] **Step 6: Commit**

Commits: `feat: add arrow, mail, copy and check icons`, `refactor: let LinkButton take a className`, `feat: add the email split button to the footer`.

---

### Task 5: Hero, page assembly and the entrance motion

**Files:**
- Create: `components/Hero.tsx`, `components/Hero.module.css`
- Modify: `app/page.tsx`, `content/site.ts` (remove `placeholder`), `tests/unit/home.test.tsx`, `tests/e2e/home.spec.ts`, `tests/e2e/a11y.spec.ts`
- Delete: `app/page.module.css`
- Test: `tests/unit/Hero.test.tsx`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `site.hero`, `site.resume`, `site.links`, `site.email`, `LinkButton` with `className`, `DownloadIcon`, `Arrow`.
- Produces: `Hero()` (server, no props). `app/page.tsx` renders `<Hero />`, and later tasks append their sections after it.

- [ ] **Step 1: Write the failing tests**

`tests/unit/Hero.test.tsx`:
- A `section` with `id="top"` is labelled by the h1. The h1's text is `site.hero.title` followed by `site.hero.titleMuted`.
- The buttons, in order: the résumé link (`download`, résumé href, name contains `site.hero.resumeLabel`), LinkedIn, GitHub, then a `mailto:` link. The three external links have no `target`.
- The strip is a `dl` with three `dt`s matching `site.hero.strip` labels.
- `site.hero.status` and `site.hero.detail` both render. (jsdom applies no CSS, so both copies of the detail are present.)

`tests/unit/home.test.tsx` (replaces the placeholder tests): exactly one h1, and it is the hero's.

`tests/e2e/home.spec.ts`: the placeholder test becomes "home renders the hero", with the title, the h1 text and `lang="en"`. Add:
- **Entrance:** at 1280×800, the pill, h1, lede, button row and strip each have one running animation named for the rise, with `animation-delay` values `0s`, `0.08s`, `0.16s`, `0.24s`, `0.32s`.
- **Reduced motion:** with `page.emulateMedia({ reducedMotion: 'reduce' })` set before `goto`, `document.getAnimations().length` is 0 straight after load, and each of the five items has computed `opacity` `1`.
- **Arrow nudge:** at 1280×800, hovering the hero LinkedIn button gives its arrow a computed transform other than `none` once the transition ends. Under `reducedMotion: 'reduce'` it stays `none`.
- **Mobile buttons:** at 390×844, the résumé button spans the row, and LinkedIn, GitHub and Email share the next row at 48px or taller. The email button's name is `Email`. At 1280×800 it is `me@bbyrne.com`.
- **Touch targets:** every visible `a, button` in `#top` is at least 44×44 at both viewports. Reuse `expectTouchTargets` (move it to `tests/e2e/touch-targets.ts` and import it in both specs). The count is 4 at both.

In `tests/e2e/a11y.spec.ts`, `visit()` waits for `document.getAnimations()` to finish (`Promise.all(animations.map(a => a.finished))`) before returning, with a comment explaining why: axe computes contrast through opacity.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test && pnpm build && pnpm test:e2e:chrome`
Expected: the new tests FAIL.

- [ ] **Step 3: Implement**

Values from the design's hero. Section padding `clamp(64px, 10vw, 120px) 0 72px`. The pill: `inline-flex`, gap 10px, padding 6px 14px, a pill border in `var(--line)`, mono 13px in `var(--muted)`, an 8px `var(--accent)` dot (`aria-hidden`), 28px below. Its text is `status · detail` on desktop. The h1 uses `--text-hero`, weight 600, tracking -0.04em, leading 1.02, max-width 1040px, with the muted tail in a `var(--muted)` span. The lede: 32px above, max-width 640px, `--text-lede`, leading 1.55, `var(--muted)`. The button row: 40px above, gap 12px. A primary résumé button with an 18px `DownloadIcon`, then LinkedIn and GitHub as secondary buttons with `Arrow direction="up-right"` after the label, then the email `mailto:` button, all 52px high, 16px/500, with 0 22px padding for the secondaries (via `className`). The strip is a `dl`: 72px above, 28px padding-top, a top border, a grid of `repeat(auto-fit, minmax(min(100%, 260px), 1fr))` with a 24px gap. Each `dt` is a mono label (12px, 0.06em, uppercase, muted). Each `dd` is 17px/500 with the detail at 400 in `var(--muted)`.

Below 900px: padding 48px 0 40px. The pill is 12px with padding 5px 12px, gap 8px, a 7px dot and 20px below, and shows only `status`. A mono 12px `var(--muted)` line with `detail` sits 14px under the lede (each copy of `detail` is `display: none` at the other breakpoint). The lede is 17px with 20px above. The buttons form a three-column grid with an 8px gap, 28px above. The résumé spans all columns. The other three are 48px high at 15px, with no arrows and the email's short label. The strip has 40px above and 20px padding-top, and is a column with a 14px gap: each entry a row with `space-between`, the `dd` at 15px and right-aligned.

Entrance: `@keyframes rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }`. Pill, h1, lede, buttons and strip use `animation: rise var(--dur-rise) var(--ease-out) both`, with delays 0, 80, 160, 240 and 320ms. Under `prefers-reduced-motion: reduce`, `animation: none`.

`app/page.tsx` renders `<Hero />`. Remove `site.placeholder` and delete `app/page.module.css`.

- [ ] **Step 4: Run the tests and Lighthouse**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome && pnpm budget && pnpm lighthouse`
Expected: all PASS, Lighthouse 0.95+ in every category on mobile and desktop. The entrance animation delays the h1's first paint, so check the mobile performance score and LCP here, not at the end. If performance drops below 0.95, report it with the numbers. Do not change the threshold or drop the animation without Brian.

- [ ] **Step 5: Commit**

Commits: `feat: add the hero`, `test: wait for entrance animations before running axe`.

---

### Task 6: Selected work

**Files:**
- Create: `components/WorkCard.tsx`, `components/WorkCard.module.css`, `components/Work.tsx`, `components/Work.module.css`
- Modify: `app/page.tsx`
- Test: `tests/unit/WorkCard.test.tsx`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `projects`, `site.work`, `images.businessInsider`, `Picture`, `Arrow`.
- Produces: `WorkCard(props: { project: Project })`, `Work()` (server).

- [ ] **Step 1: Write the failing tests**

`tests/unit/WorkCard.test.tsx`:
- For each project: an `article` holds an h3 with the title, and a `dl` whose `dt`s are `site.work.rows` in order (Problem, Built, Outcome), each followed by the matching text. The meta line shows the number and the org. The `/` separator is `aria-hidden`.
- Each tag renders as text, and each link renders with its label and href, with an up-right arrow.
- The featured card renders a `figure`, holding a link to `site.work.businessInsider.href` that wraps the picture (the link's name is the image alt) and a `figcaption` reading `site.work.businessInsider.caption`. The badge renders. No other card has a figure.
- If a project has `context`, its text renders after the `dl`, with a link to `sourceHref` named `sourceLabel`. Skip this test with `it.skipIf(!projects.some(p => p.context))`.
- `Work()` renders a section with `id="work"`, labelled by the h2 `site.work.heading`, with four articles in project order.

`tests/e2e/home.spec.ts`:
- **Layout at 1280×800:** the featured and wide cards span the grid's full width (their width equals the grid's). The two half cards sit side by side with equal widths.
- **Thumbnail:** the featured image renders 300 CSS px wide at 1280×800 (±1px), and is not wider than its card at 320×640.
- **Hover:** hovering the featured card scales the image (its computed transform is not `none` once the transition ends). Under `reducedMotion: 'reduce'` it stays `none`.
- **Touch targets:** every visible `a` in `#work` is at least 44×44 at both viewports.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test && pnpm build && pnpm test:e2e:chrome`
Expected: the new tests FAIL.

- [ ] **Step 3: Implement**

`Work`: section padding `var(--section-y) 0`. A header row with the h2 (`--text-h2`, weight 600, tracking -0.03em) and the kicker (mono 13px, muted), baseline-aligned, `space-between`, wrapping, 32px below. The grid is `repeat(auto-fit, minmax(min(100%, 500px), 1fr))` with a 20px gap. `featured` and `wide` cards span `1 / -1`.

`WorkCard`, values from the design: an `article` with a `var(--surface)` background, a 1px `var(--line)` border, `var(--radius-card)`, padding 32px, a flex column and a 20px gap. The meta line is mono 13px muted with a 10px gap. The badge is a pill chip (padding 3px 10px, `var(--chip)` background, `var(--ink)` text). The h3 uses `--text-h3` (26px, leading 1.15, weight 600, tracking -0.02em); the featured h3 uses `clamp(26px, 2.6vw, 34px)` with leading 1.1. The `dl` is a grid of `96px 1fr` with a 14px/16px gap at 16px/1.5; its `dt` is a mono label with 4px padding-top. The `wide` card's `dl` is instead `repeat(auto-fit, minmax(min(100%, 300px), 1fr))` with a 16px/32px gap, each row stacking the label above the text. Tags are chips: padding 4px 10px, `var(--radius-chip)`, `var(--chip)`, mono 12px. Links are `inline-flex`, at least 44px high, 15px, with `text-underline-offset: 4px` and an `Arrow`.

The featured card is a grid of `minmax(0, 1fr) auto` with a 40px gap and padding `clamp(24px, 3vw, 40px)`. The text column comes first in the DOM. The figure is centred vertically: a frame with padding 14px, radius 16px and a `var(--chip)` background, holding the link around `Picture` (300px wide, radius 10px, the design's two-layer shadow, `max-width: 100%`, `height: auto`), then the caption (mono 12px, muted, 10px above). Hovering the card scales the image to `scale(1.015)` over 500ms `var(--ease-out)`. Under reduced motion, no transform.

Below 900px: card padding 20px, radius 18px, gap 14px. h3 22px, featured 24px. The `dl` rows stack (label above text). Tags are hidden, matching the mock. The featured card is a single column with the figure after the text, centred.

Append `<Work />` to `app/page.tsx`.

- [ ] **Step 4: Run the tests**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome`
Expected: all PASS, including the export test's `<img>` attribute checks, which now bind.

- [ ] **Step 5: Commit**

Commit: `feat: add the selected work section`.

---

### Task 7: Impact and skills

**Files:**
- Create: `components/Impact.tsx`, `components/Impact.module.css`, `components/Skills.tsx`, `components/Skills.module.css`
- Modify: `app/page.tsx`
- Test: `tests/unit/Impact.test.tsx`, `tests/unit/Skills.test.tsx`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `stats`, `skillGroups`, `site.impact`, `site.skills`.
- Produces: `Impact()`, `Skills()` (server).

- [ ] **Step 1: Write the failing tests**

`tests/unit/Impact.test.tsx`: a section with `id="impact"`, labelled by the h2 `site.impact.heading`, holds a list of four items. Each item shows its label, its value with the unit (when set), and its caption, in that order.

`tests/unit/Skills.test.tsx`: a section with `id="skills"`, labelled by the h2 `site.skills.heading`, holds five h3s in `skillGroups` order. Each is followed by a list whose items are the group's skill names, with the `detail` text inside the same item when set.

`tests/e2e/home.spec.ts`:
- **Stats on one line:** at widths 1440, 1280, 1024, 900, 899, 390 and 320, for each stat value element: its height is less than 1.5× its computed line height (one line), and its `scrollWidth` is at most its card's content width.
- **Mobile grid:** at 390×844 the stats are two columns (items 1 and 2 share a top offset).

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test && pnpm build && pnpm test:e2e:chrome`
Expected: the new tests FAIL.

- [ ] **Step 3: Implement**

`Impact`, values from the design: section padding `var(--section-y) 0`. The h2 is styled as a label (mono 13px/500, 0.08em, uppercase, muted, 32px below). A `ul` with no list styling, as a grid of `repeat(auto-fit, minmax(min(100%, 250px), 1fr))` with a 16px gap. Each `li`: padding 28px, `var(--radius-stat)`, border, `var(--surface)`, a flex column with a 14px gap. The label is a pill chip (padding 4px 10px, mono 12px, 0.04em, uppercase, muted, `align-self: flex-start`). The value is weight 600, tracking -0.04em, leading 1, tabular numerals, `white-space: nowrap`, with the unit in a span at 0.45em and tracking 0. The caption is 16px/1.45, muted, with a top border and 14px padding-top. The size: the design's `--text-stat` overflows a quarter-width card at 1440px with `nowrap`, so trim it a step for the four-up row (for example `clamp(36px, 3.4vw, 46px)`), and let the e2e test decide. Change the value in this module, not the token.

Below 900px: two columns with a 10px gap. Items get padding 16px, radius 14px and a 10px gap. The label is plain mono 11px, 0.06em, uppercase, muted, with no chip background. The value is 28px (smaller at 320px if the test needs it), with the unit at 0.5em. The caption is 14px/1.4 with 10px padding-top.

`Skills`: section padding `var(--section-y) 0` with a top border. The h2 is 32px above the grid. The grid is `repeat(auto-fit, minmax(min(100%, 320px), 1fr))` with a 40px/48px gap. Each h3 is a label (mono 12px/500, 0.08em, uppercase, muted, 14px below). The list is a column with no styling, a 10px gap, at 18px. The detail is in a `var(--muted)` span preceded by ` — `. Below 900px: section padding 40px 0, groups 20px apart, h3 8px below. The list flows inline and wraps at 17px/1.5, with a `·` separator before every item but the first (`content: '·' / ''`, so it is not read aloud).

Append `<Impact />` after `<Work />`, and `<Skills />` last (About goes between them in Task 8).

- [ ] **Step 4: Run the tests**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:e2e:chrome`
Expected: all PASS.

- [ ] **Step 5: Commit**

Commits: `feat: add the impact section`, `feat: add the skills section`.

---

### Task 8: About

**Files:**
- Create: `components/About.tsx`, `components/About.module.css`
- Modify: `app/page.tsx`, `tests/e2e/home.spec.ts`
- Test: `tests/unit/About.test.tsx`, `tests/e2e/images.spec.ts`

**Interfaces:**
- Consumes: `site.about`, `images.portrait`, `images.headshot`, `Picture`.
- Produces: `About()` (server).

- [ ] **Step 1: Write the failing tests**

`tests/unit/About.test.tsx`: a section with `id="about"`, labelled by the h2 `site.about.heading`. It holds a `figure` with the picture (main portrait, small headshot) and a `figcaption` with both caption halves; both paragraphs; and a `dl` of the three facts.

`tests/e2e/images.spec.ts`, using `test.use({ deviceScaleFactor: 2 })`, at 1280×800 and at 390×844. Scroll each image into view and wait for `img.complete`. For every `img` on the home page:
- `naturalWidth / clientWidth >= 1.95`.
- `|naturalWidth / naturalHeight - clientWidth / clientHeight| < 0.02` (not stretched).
- `currentSrc` ends in `.avif` in Chromium (the AVIF source wins). Check only `.avif` or `.webp` in the other browsers.
- At 390×844 the about image's `currentSrc` contains the headshot's id, and at 1280×800 the portrait's.

`tests/e2e/home.spec.ts`:
- **Section order:** the h2s in `main` read Selected work, Impact heading, About, Skills, in order. Every header nav target (`#work`, `#impact`, `#about`, `#skills`, `#contact`) exists exactly once.
- **Mobile about:** at 390×844 the image is 88×88 and sits on the same row as the h2. The caption and the facts are hidden.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm test && pnpm build && pnpm test:e2e:chrome`
Expected: the new tests FAIL.

- [ ] **Step 3: Implement**

Values from the design: the section is a wrapping flex row with a 40px/72px gap, padding `var(--section-y) 0`. The figure: `flex: 0 1 380px`, `min-width: min(100%, 280px)`, radius 24px, border, `var(--surface)`, overflow hidden, a flex column. The picture is `Picture image={images.portrait} small={images.headshot}`, with the img at `width: 100%`, `height: auto`, `aspect-ratio: 4 / 5`, `object-fit: cover`. The figcaption is a `space-between` row with padding 14px 20px, a top border, and mono 12px, 0.04em, uppercase, muted. The text column: `flex: 1 1 460px`, `max-width: 680px`, a flex column centred vertically, a 24px gap, 19px/1.6. The h2 uses `--text-h2` with leading 1.1. The second paragraph is muted. The facts `dl`: 8px above, 24px padding-top, a top border, a grid of `repeat(auto-fit, minmax(min(100%, 150px), 1fr))` with a 20px gap, leading 1.4. Each `dt` is a label and each `dd` is 17px/500.

Below 900px, matching the mock: section padding 40px 0. The figure becomes the 88px square headshot (radius 18px, border, no caption) on one row with the h2 (16px gap, 20px below), and the paragraphs follow at 17px, 16px apart. The facts are hidden. DOM order stays figure, h2, paragraphs, facts. Use a grid with `display: contents` on the text column, or an equivalent that keeps that order.

Insert `<About />` between `<Impact />` and `<Skills />`.

- [ ] **Step 4: Run the tests**

Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome && pnpm budget`
Expected: all PASS.

- [ ] **Step 5: Commit**

Commits: `feat: add the about section`, `test: check images are sharp and unstretched on high-density screens`.

---

### Task 9: Design document, full verification and the pull request

**Files:**
- Modify: `docs/design.md`, `README.md` (only if commands changed beyond Task 3)

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Update `docs/design.md`**

Replace "Not yet built" for stage 3 with sections on: the home page structure and section spacing; the hero (pill, strip, button row on both layouts); the work cards (three layouts, the featured figure and why it is a small thumbnail); stat cards and the one-line rule; about; skills; the email split button (states, the live region, no-JS behaviour, the copy half on phones); motion (the entrance and its stagger, the two hover effects, reduced motion turning off animation and transforms); images (sources in `assets/images/`, the variants, `Picture`, lazy loading, the upscaling guard, art direction for the small headshot). Check it against the private content notes before committing.

- [ ] **Step 2: Run every gate locally**

Run: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:build && pnpm check:links && pnpm budget && pnpm test:e2e:chrome && pnpm lighthouse && pnpm test:base-path && pnpm build`
Expected: all PASS. Lighthouse is 0.95 or better in all four categories on mobile and desktop. Paste the real output, not a summary.

- [ ] **Step 3: Commit, then run the whole-branch review**

Commit: `docs: describe the home page`. Run a whole-branch review on the most capable model, against this plan and the spec, leaving `pnpm-lock.yaml` out of the diff. The review also checks every content string against the approved review file. Fix real findings in one wave of `fix:` commits and re-run Step 2.

- [ ] **Step 4: Push and open the PR**

With Brian's go-ahead, push. Open a PR titled `Stage 3: home page`. The body links this plan, and lists what was built; the tests and gates added; the JavaScript budget figure against the 154 kB cap; the local Lighthouse scores; what was verified locally (Chromium) and what only CI verifies (Firefox, WebKit); the layout calls Brian should look at (the featured card around the thumbnail, the copy half kept on phones, tags hidden on phones, the trimmed stat size). It ends with the standard generated-with line.
Expected: `checks` passes. Fix real failures with `fix:` commits, never by loosening a gate.

- [ ] **Step 5: Hand to Brian**

Run `pnpm build && pnpm preview` and give Brian the PR link and `http://localhost:4173`. He reviews and merges. After the merge, watch the deploy and confirm on the live `github.io` page that every section renders in both themes, the images load from under the base path, the copy button works, and there are no failed requests or console errors.

---

## Done when

- Brian has approved every piece of employer copy, merged the PR with `checks` green, and the deploy and smoke jobs have passed.
- The live home page matches the approved design apart from the content changes the spec lists, in both themes, from 320px up.
- `ThemeToggle`, `MobileMenu` and `EmailButton` are the only client components. The budget is under the cap, and Lighthouse is 95+ everywhere.
- No excluded figure, private screenshot or design card 02 copy is in the repo or its history, and the city appears at most once on the site.
