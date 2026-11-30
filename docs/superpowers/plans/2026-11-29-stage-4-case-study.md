# Stage 4: Case Study Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Cite Check Report case study at `/work/cite-check-report/`, written in MDX, with its "On this page" nav, linked from the featured home card. All copy is approved by Brian before it is committed.

**Architecture:** Each case study is one MDX file in `content/work/`. Its frontmatter holds everything above the article: title, kicker, lede, the meta row, the figure and the three summary cards. Its body holds the `##` sections, written in Markdown plus five MDX components. `app/work/[slug]/page.tsx` finds the slugs by listing that folder (`generateStaticParams`, no dynamic fallback), imports the file, validates the frontmatter and assembles the page from server components. `lib/case-studies.ts` lists the slugs, validates the frontmatter and builds the nav items from the file's `##` headings, using the same slugger `rehype-slug` uses for the heading ids. `CaseStudyNav` is the one new client component. Without JavaScript it is a plain list of anchor links.

**Tech Stack:** Next.js 16 (App Router, static export, Turbopack), `@next/mdx` with `remark-frontmatter`, `remark-mdx-frontmatter` and `rehype-slug`, React 19, TypeScript, CSS Modules, Vitest + Testing Library, Playwright + axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-site-design.md`

## Global Constraints

- Branch `stage-4-case-study`, cut from `footer-lede-leadership`. Its one commit (the footer lede mentions leadership roles) ships in this PR, as Brian decided. One PR. This plan is committed on the branch before Task 1.
- **Copy gate.** The whole case study is employer copy. No case-study copy is written into the repo until Brian has approved it in the session (Task 1). Task 6 copies the approved text word for word. No subagent writes copy from scratch. Tests use their own fixture strings, never draft copy. The review file lives outside the repo and is never published.
- Content rules from the spec apply everywhere: "thousands of firms" (never a number); "16,000+ users"; "~7,500 reports generated in the first year" with no qualifying clause; "3–4 wks, from assignment to v1 in production". "A year of iteration" is a short summary, not the design's month-by-month list. The design's second figure is dropped, and the only image is the cleared Cite Check screenshot (`images.citeCheck`). Site copy and the résumé agree wherever they state the same fact. The home city does not appear on this page.
- Before writing any Next.js or MDX code, read `node_modules/next/dist/docs/01-app/02-guides/mdx.md`, including "Using Plugins with Turbopack". Under Turbopack, remark and rehype plugins are passed by package name as strings. Do not use `next/image`.
- **Checked while planning:** `@next/mdx@16.4.6`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`, `remark-frontmatter`, `remark-mdx-frontmatter`, `rehype-slug` and `github-slugger` install with no peer warnings. A throwaway route built under Turbopack with the frontmatter exported as `frontmatter`, slugged `##` ids, components from `mdx-components.tsx`, a clean typecheck, and no client JavaScript added by MDX.
- Run every command with Node 22 active (`.nvmrc`). Locally, browser tests run with `pnpm test:e2e:chrome`. CI runs Chromium, Firefox and WebKit, and it is the source of truth.
- Keep the deliberate version pins (ESLint `^9`, TypeScript `~6.0.3`, `@types/node` `^22`). `pnpm install` must stay free of peer-dependency warnings.
- Styling is CSS Modules plus `styles/tokens.css` and `styles/globals.css`. No inline `style` props. Exact values come from the design's case-study markup. The design has no phone mock of this page. It follows the home page's stacking rules, and the nav sits above the article and is not sticky.
- `@media (max-width: 899px)` is the one layout breakpoint, written as a literal.
- Components never hard-code copy. Case-study copy comes from the MDX file. Shared UI strings come from `site.caseStudy`. Server components by default. `CaseStudyNav` takes its strings and items as props, and is added to `ALLOWED_CLIENT_COMPONENTS` in the commit that creates it, with its reason. `lib/` never carries `'use client'`.
- Links: `next/link` for page links (the featured card's case-study link). `withBasePath` for `public/` files and links to home sections (`/#work`, as plain `<a>`). Same-page anchors (`#context`, `#top`) are plain `<a href="#…">`.
- Section ids are the `rehype-slug` slugs of the `##` headings: `context`, `my-role`, `how-i-built-it`, `key-decisions`, `a-year-of-iteration`, `results` if Task 1 keeps the design's headings. The intro header is `#top` and the h1 is `#case-study-title`.
- Motion is CSS only and animates only `opacity` and `transform`. Under `prefers-reduced-motion: reduce`, entrance animations are `none`, hover transforms are `none`, and smooth scrolling is off (already global).
- Every `<img>` has explicit `width` and `height`, an `alt`, `loading="lazy"` and `decoding="async"`. No image renders wider than its largest variant allows at 2x (1600px file, 800 CSS px).
- Touch targets are at least 44×44. Links inline in body paragraphs are the one exception, under WCAG 2.5.8's inline exception.
- Never loosen a gate or threshold: Lighthouse 0.95 in every category, JavaScript cap `154000` bytes, axe clean in both themes.
- Nothing from the private design reference is committed. Plans, docs, commit messages, comments and PR text never mention the local machine, local paths, domain or DNS details, or repository security settings.
- Conventional Commits. Keep agent co-author lines. Use `fix:` only for problems actually found. Check every commit message before committing: history is not rewritten in this repo. Every commit builds on its own.

## Decisions for Brian (made in this plan)

1. **Frontmatter, as the spec says.** `remark-frontmatter` + `remark-mdx-frontmatter`, not an exported object. The frontmatter holds everything above the article, not only the meta row, so a second case study is one new file with no code change.
2. **Section ids are heading slugs** (`my-role`, `how-i-built-it`, …), not the design's short ids (`role`, `approach`). This avoids a custom remark plugin, and the ids stay readable in shared URLs. If a heading is renamed, its id changes with it.
3. **Figure layout.** The figure is a full-width `--chip` panel, as in the design. Inside it, the screenshot is centred and capped at 800 CSS px, so the 1600px file is a true 2x. The design's figure ran edge to edge (about 1100px at desktop), which would need a source over 2200px wide; ours is 1600. Rejected alternative: a narrower figure left-aligned with the lede, which leaves the right half of the page empty above the summary cards.
4. **Shared shell.** The page uses the site's header and full footer, not the simplified header and footer in the case-study mock.
5. **The "More" back card is a component** (`BackCard`) in the route, with its labels in `site.caseStudy`. Every case study gets it, and no MDX file repeats it.
6. **`rise` moves to `styles/motion.module.css`.** Components set their stagger with a `--rise-delay` custom property, so no stylesheet-order question decides a delay. The hero's `nth-child(3)` delay (a parked item) is replaced by a class at the same time.
7. **The scope note in "My role"** becomes a sixth small MDX component, `<Note>`. A Markdown blockquote would announce it as a quotation.

## Review Focus

1. **Clicking a nav item during a smooth scroll.** The clicked item is highlighted at once and stays highlighted for the whole scroll, even as other sections pass the threshold. After the scroll, the highlight follows the page again. At the bottom of the page the last item wins. Pinned by unit tests in Task 4 and e2e tests in Task 7.
2. **Arriving on a deep link** (`/work/cite-check-report/#key-decisions`). The highlight matches the section in view once the page hydrates, with no scroll event needed. Pinned in Tasks 4 and 7.
3. **No JavaScript.** The nav is a working list of anchor links with no highlight and no `aria-current`. The intro is fully visible. Nothing on the page is a dead control. Pinned in Task 7.
4. **A second case study, or a broken one.** Only real slugs are exported (`out/work/` holds exactly the MDX files). A missing or mistyped frontmatter field fails the build with a message naming the file and the field. An unknown image key fails the same way. Pinned by unit tests in Task 5 and export tests in Task 6.
5. **Narrow and high-density screens.** At 320px nothing scrolls sideways (the meta row's stack line, the results values, the back card). The result values stay on one line inside their cards. At device pixel ratio 2 the screenshot is at least 1.95x sharp at every width up to 1440px. Pinned in Tasks 6 and 8.

---

## File structure

| File | Responsibility |
| --- | --- |
| `styles/motion.module.css` | The shared `rise` entrance, with `--rise-delay`, off under reduced motion |
| `components/icons.tsx`, `components/Arrow.tsx` + `.module.css` | Left and up arrows; arrow icons take a size; `Arrow` gains `left` with its own nudge |
| `components/Picture.tsx` | Optional `sizes` override |
| `components/mdx/*.tsx` + `.module.css` | `Steps`/`Step`, `Decision`, `Timeline`/`Milestone`, `Stats`/`Stat`, `Note`, `Figure` |
| `lib/active-section.ts` | Pure scroll-spy rule: which section is current |
| `components/CaseStudyNav.tsx` + `.module.css` | Client: the "On this page" nav |
| `lib/case-studies.ts` | Slugs, frontmatter validation, nav items from `##` headings |
| `mdx-components.tsx` | Registers the MDX components (required by `@next/mdx`) |
| `next.config.ts` | Wraps the config with `@next/mdx` and its plugins |
| `content/work/cite-check-report.mdx` | The approved case-study copy |
| `content/site.ts` | `caseStudy` UI strings; `work.caseStudyLabel`, `work.caseStudyShortLabel` |
| `content/projects.ts` | `caseStudy?: string` (slug) on the featured project |
| `components/CaseStudyIntro.tsx`, `CaseStudySummary.tsx`, `BackCard.tsx` + modules | The sections around the article |
| `app/work/[slug]/page.tsx` + `page.module.css` | The route, its metadata and the article layout |
| `budget.json`, `lighthouserc.*.json`, `tests/e2e/a11y.spec.ts` | The new page joins every gate |
| `docs/design.md`, the spec | Describe the case study; record the settled figure layout |

---

### Task 1: Copy review (controller only, gated, no commit)

The controller does this task itself. No subagent and no repo file.

- [ ] **Step 1: Extract the résumé's text** from `public/brian-byrne-resume.pdf`, to check every claim against it.

- [ ] **Step 2: Draft the review file** outside the repo, at the private path in the shared local context. One table row per piece of copy, four columns: section; the design's text, with excluded values described rather than quoted; the proposed text; the source or rule applied. Rows, from the design's case-study markup:
  - **Page:** the document title and description.
  - **Intro:** the back link label, kicker, h1, lede, and the five meta items (label, value, and the Press link's URL).
  - **Figure:** the caption. The design's caption describes its own private capture, so ours is drafted for the cleared screenshot. The alt text is `images.citeCheck.alt`, already approved, and is listed for reference.
  - **Summary:** the three card labels and texts.
  - **Nav:** its heading, the six section headings (which are also the nav labels) and "Back to top".
  - **Body:** every paragraph of Context and My role; the scope note; the five steps (title and text); the four decisions (title and text); the softened "A year of iteration"; the three results (value and caption) and the closing paragraph.
  - **Around the page:** the "More" nav label, the back card's kicker and label, and the featured home card's link labels (desktop and short).

  Apply: the content rules; no figure from the design's dropped second image (its caption row is marked dropped); the results caption for users says "thousands of firms"; the reports caption has no qualifying clause; agreement with the résumé (role, timeline, stack, the four decisions, the storage move with per-flag notes). Unlisted details (who reviewed the work, customer concerns, sales usage, the CEO's role) default to "keep as designed", and each is flagged in its row for Brian.

- [ ] **Step 3: Offer Brian an early look, once.** If he says yes, Task 6 runs up to its Step 5 with the draft copy and nothing committed, and the controller serves the build at `localhost:4173`. Task 6 commits only after approval, with the approved text.

- [ ] **Step 4: Show the changed and new rows in the session and iterate until Brian approves.** Summarise rows kept as designed. Mark the file APPROVED with the date and any edits. This is a hard gate: Task 6 does not start until every row is approved. Tasks 2–5 contain no case-study copy and may run before approval.

---

### Task 2: Shared motion, arrows and `Picture` sizes

**Files:**
- Create: `styles/motion.module.css`
- Modify: `components/Hero.tsx`, `components/Hero.module.css`, `components/icons.tsx`, `components/Arrow.tsx`, `components/Arrow.module.css`, `components/Picture.tsx`
- Test: `tests/unit/Arrow.test.tsx`, `tests/unit/Picture.test.tsx`, `tests/e2e/home.spec.ts` (existing tests guard the refactor)

**Interfaces:**
- Produces:
  - `styles/motion.module.css`: class `rise`, `animation: rise var(--dur-rise) var(--ease-out) var(--rise-delay, 0ms) both`, with the keyframes from `Hero.module.css` (`from { opacity: 0; transform: translateY(14px) }`), and `animation: none` under reduced motion.
  - `icons.tsx`: `ArrowLeftIcon` (paths `M19 12H5`, `m11 6-6 6 6 6`) and `ArrowUpIcon` (paths `M12 19V5`, `m6 11 6-6 6 6`, 14px). `ArrowRightIcon`, `ArrowUpRightIcon` and `ArrowLeftIcon` take `size?: 16 | 22` (default 16).
  - `Arrow(props: { direction: 'right' | 'up-right' | 'left'; size?: 16 | 22 })`. `left` nudges `translateX(-3px)` when an ancestor `a` is hovered. The others are unchanged.
  - `Picture` takes `sizes?: string`, which replaces `image.sizes` on the main sources only.

- [ ] **Step 1: Write the failing tests**
  - `Arrow.test.tsx`: `direction="left"` renders an svg containing a path `d="M19 12H5"`. `size={22}` gives the svg `width="22"`.
  - `Picture.test.tsx`: with `sizes="(max-width: 899px) 100vw, 800px"`, both main sources carry that `sizes`. Without it they carry `image.sizes`. With `small` set, the small sources keep `small.sizes`.

- [ ] **Step 2: Run them and see them fail.** Run: `pnpm test`. Expected: the new tests FAIL.

- [ ] **Step 3: Implement.** Move the keyframes and the reduced-motion rule out of `Hero.module.css` into `motion.module.css`. The hero's five items take `motion.rise` plus their own class, which sets `--rise-delay` (0, 80, 160, 240, 320ms). The lede gets a class for its delay instead of `.rise:nth-child(3)`.

- [ ] **Step 4: Run the tests.** Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:e2e:chrome`. Expected: all PASS, including the existing hero stagger (`0s`, `0.08s`, `0.16s`, `0.24s`, `0.32s`, name matching `/rise/`) and reduced-motion tests, unchanged.

- [ ] **Step 5: Commit.** Commits: `refactor: share the rise entrance animation`, `feat: add left and up arrows and sized arrow icons`, `feat: let Picture override sizes`.

---

### Task 3: MDX body components

**Files:**
- Create: `components/mdx/Steps.tsx`, `Decision.tsx`, `Timeline.tsx`, `Stats.tsx`, `Note.tsx`, `Figure.tsx`, each with a `.module.css`
- Test: `tests/unit/mdx-components.test.tsx`

**Interfaces:**
- Consumes: `Picture` with `sizes`, `images`, `SiteImage`.
- Produces (all server components, every `children` is `ReactNode`):
  - `Steps({ children })` renders an `ol`. `Step({ title, children })` renders an `li` holding an `h3` and a `div` of children. Numbers come from a CSS counter, `content: counter(step, decimal-leading-zero) / ''`, so they show as `01`–`05` and are not read out twice.
  - `Decision({ title, children })` renders a `div` card holding an `h3` and a `div`.
  - `Timeline({ children })` renders an `ol`. `Milestone({ when, children })` renders an `li` with `when` in a block span, then a `div`.
  - `Stats({ children })` renders a `ul`. `Stat({ value, children })` renders an `li` with the value in a span, then the caption in a `div`.
  - `Note({ children })` renders a `div` (not a blockquote).
  - `Figure({ image, caption, sizes })`: `image: SiteImage; caption: string; sizes?: string`. Default `sizes` is `'(max-width: 899px) 100vw, 800px'`. It renders a `figure`, a frame `div`, the `Picture`, and a `figcaption`.

- [ ] **Step 1: Write the failing tests** with fixture strings only:
  - Steps with three `Step`s: an `ol` with three `li`s, each holding an `h3` with its title, then its body text. The `h3`s are level 3.
  - Decision: an `h3` with the title, then the body.
  - Timeline with two `Milestone`s: an `ol` of two `li`s, and each shows `when` before its text.
  - Stats with two `Stat`s: a `ul` of two `li`s, each value before its caption.
  - Note renders its children and contains no `blockquote`.
  - Figure with `images.citeCheck`: a `figure` holds an `img` with the image's alt, and a `figcaption` with the caption. The AVIF source's `sizes` is `(max-width: 899px) 100vw, 800px`.

- [ ] **Step 2: Run them and see them fail.** Run: `pnpm test`. Expected: FAIL, modules missing.

- [ ] **Step 3: Implement**, values from the design. Steps: no list style, top border; each `li` a flex row, gap 24px, padding 24px 0, bottom border; the number mono 14px in `var(--accent)` with 4px padding-top; `h3` 20px/600, 6px below; the body in `var(--muted)`, its paragraphs with no margin. Decision: padding 24px, radius 16px, border, `var(--surface)`; `h3` 19px/600, 8px below; body 16px/1.65 muted; `.decision + .decision` 16px apart. Timeline: no list style, a 2px `var(--line)` left border; each `li` padding `0 0 24px 24px` (the last `0 0 0 24px`); `when` mono 13px in `var(--accent)`; text 17px. Stats: a grid of `repeat(auto-fit, minmax(min(100%, 200px), 1fr))`, gap 12px; each `li` padding 20px, radius 14px, border, `var(--surface)`, a column with a 6px gap; value 36px/600, tracking -0.04em, leading 1, `white-space: nowrap`; caption 15px/1.4 muted. Note: padding 16px 20px, radius 12px, `var(--chip)`, 16px/1.6, `strong` at 600. Figure: margin `0 0 56px`; frame padding `clamp(12px, 2vw, 24px)`, radius 20px, `var(--chip)`; the img `display: block; width: 100%; max-width: 800px; height: auto; margin-inline: auto`, radius 12px, shadow `0 1px 2px rgb(0 0 0 / 8%), 0 16px 40px rgb(0 0 0 / 12%)`; figcaption 14px muted, 12px above. Steps, Decision, Timeline and Stats have a 24px top margin, which collapses with a heading's 16px bottom margin.

- [ ] **Step 4: Run the tests.** Run: `pnpm test && pnpm lint && pnpm typecheck`. Expected: PASS.

- [ ] **Step 5: Commit.** Commit: `feat: add the case-study MDX components`.

---

### Task 4: The "On this page" nav

**Files:**
- Create: `lib/active-section.ts`, `components/CaseStudyNav.tsx`, `components/CaseStudyNav.module.css`
- Modify: `tests/unit/client-components.test.ts`
- Test: `tests/unit/active-section.test.ts`, `tests/unit/CaseStudyNav.test.tsx`

**Interfaces:**
- Produces:
  - `activeSection(tops: readonly number[], atBottom: boolean, threshold?: number): number` from `lib/active-section.ts`. `threshold` defaults to `ACTIVE_THRESHOLD = 140`. It returns the index of the last section whose top is at or above the threshold (`top <= threshold`), or 0 if none is. If `atBottom`, it returns the last index.
  - `type SectionLink = { id: string; label: string }` (exported from `lib/active-section.ts`, so server code can import it without importing the client component).
  - `CaseStudyNav(props: { items: readonly SectionLink[]; heading: string; backToTop: string })` (client). It renders `<nav aria-labelledby>` pointing at its `h2` (the `heading`), an `ol` of `<a href="#id">` links, then a "Back to top" `<a href="#top">` with `ArrowUpIcon`.

- [ ] **Step 1: Write the failing tests**
  - `active-section.test.ts`: tops `[500, 900]` gives 0. `[100, 900]` gives 0. `[-400, 120]` gives 1. `[-400, 141]` gives 0. `[-900, -400, 600]` with `atBottom` gives 2. An empty array gives 0.
  - `CaseStudyNav.test.tsx` (fake timers, a stubbed `getBoundingClientRect` per heading, and `scrollY`, `innerHeight` and `scrollHeight` set per case):
    - Renders the heading as the nav's name, one link per item with `href="#<id>"` in order, and the back-to-top link to `#top`.
    - After mount, with the first heading below the threshold, the first link has `aria-current="location"` and no other link has it.
    - Mounted with the third heading's top at 32: the third link is current with no scroll event (deep link, Review Focus 2).
    - Scroll event with the second heading's top at 100: after the next animation frame the second link is current.
    - **Click lock:** click the fifth link. It is current at once. Fire scroll events every 50ms for 2000ms with the tops moving so that sections 2–4 cross the threshold. It stays on the fifth throughout. 150ms after the last scroll event (and at least 1200ms after the click), a scroll event with the second heading at the threshold makes the second current.
    - **Bottom:** at the bottom of the page (`scrollY + innerHeight >= scrollHeight - 4`), a scroll event makes the last link current even though its top is below the threshold.
    - Unmounting removes the scroll and resize listeners and cancels a pending frame (spy on `removeEventListener` and `cancelAnimationFrame`).

- [ ] **Step 2: Run them and see them fail.** Run: `pnpm test`. Expected: FAIL.

- [ ] **Step 3: Implement.** On mount, on `scroll` (passive, on `window`) and on `resize`, schedule one `requestAnimationFrame` that reads each heading's `getBoundingClientRect().top`, works out `atBottom`, and sets the current id via `activeSection`. A click sets the current id and a lock that lasts until 1200ms after the click, extended to 150ms after each scroll event that arrives while it is locked. Scroll events during the lock do not recompute. The click does not call `preventDefault` or scroll from script: the browser follows the anchor, and CSS decides whether it scrolls smoothly, so reduced motion needs no code. Only the current link gets `aria-current="location"`. Before hydration no link has it.

  Styles, from the design: the `h2` is a label (mono 12px/500, 0.08em, uppercase, muted, 14px below). The `ol` has no list style, at 15px. Each link: `display: flex; align-items: center; min-height: 44px; box-sizing: border-box`, padding `9px 0 9px 16px`, a 2px `var(--line)` left border, `var(--muted)`, no underline, transitions on color and border-color over 200ms. Hover is `var(--ink)`. `[aria-current='location']` is `var(--ink)` at 500 with a `var(--accent)` border. No transition under reduced motion. Back to top: `inline-flex`, gap 6px, at least 44px high, 16px above, 14px, muted. The nav is `position: sticky; top: 32px`, and `position: static` below 900px.

  Add `'components/CaseStudyNav.tsx'` to `ALLOWED_CLIENT_COMPONENTS` in the same commit. Reason, in a comment: it highlights the section in view.

- [ ] **Step 4: Run the tests.** Run: `pnpm test && pnpm lint && pnpm typecheck`. Expected: PASS.

- [ ] **Step 5: Commit.** Commits: `feat: add the scroll-spy rule for case-study sections`, `feat: add the On this page nav`.

---

### Task 5: MDX pipeline and the case-study loader

**Files:**
- Create: `lib/case-studies.ts`, `mdx-components.tsx`
- Modify: `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `README.md` (stack line, if it lists the stack)
- Test: `tests/unit/case-studies.test.ts`

**Interfaces:**
- Consumes: `images` from `content/images.ts`; the Task 3 components; `SectionLink` from `lib/active-section.ts`.
- Produces, from `lib/case-studies.ts`:
  - `type MetaItem = { label: string; value: string; href?: string }`.
  - `type CaseStudyFrontmatter = { title: string; kicker: string; lede: string; meta: readonly MetaItem[]; figure: { image: keyof typeof images; caption: string }; summary: { problem: string; built: string; outcome: string } }`.
  - `caseStudySlugs(dir?: string): string[]`: the sorted basenames of `*.mdx` files in `dir` (default `content/work`).
  - `parseFrontmatter(value: unknown, slug: string): CaseStudyFrontmatter`. It returns the value typed, or throws `case study <slug>: <path> must be <expected>`, for example `case study demo: meta[1].value must be a non-empty string`, `case study demo: figure.image must be one of portrait, headshot, citeCheck`, or `case study demo: meta[0].href must be an https URL`.
  - `sectionsFromSource(source: string): SectionLink[]`: one item per line starting `## ` outside fenced code blocks and outside the frontmatter. `label` is the heading text. `id` comes from one `GithubSlugger` instance across the file, as `rehype-slug` does.
  - `readCaseStudySource(slug: string, dir?: string): string`.
- `mdx-components.tsx` exports `useMDXComponents(): MDXComponents` returning `{ Steps, Step, Decision, Timeline, Milestone, Stats, Stat, Note, Figure }`.
- `next.config.ts`: `pageExtensions: ['ts', 'tsx']` (MDX files are content, never routes), wrapped with `createMDX({ options: { remarkPlugins: ['remark-frontmatter', 'remark-mdx-frontmatter'], rehypePlugins: ['rehype-slug'] } })`.

- [ ] **Step 1: Write the failing tests** (`// @vitest-environment node`; fixtures written to a temp directory):
  - `caseStudySlugs` on a folder with `b.mdx`, `a.mdx` and `notes.txt` returns `['a', 'b']`.
  - `parseFrontmatter` accepts a complete fixture and returns it unchanged. It throws the messages above for: a missing `title`; an empty `meta[1].value`; `figure.image: 'nope'`; `meta[0].href: 'http://x'`; `summary` missing `outcome`; and `null`.
  - `sectionsFromSource` on a fixture with frontmatter, `## Context`, `## My role`, a fenced block containing `## Not a heading`, `### Sub`, and two `## Results` headings returns ids `['context', 'my-role', 'results', 'results-1']` with labels to match.
  - For every real slug, `sectionsFromSource(readCaseStudySource(slug))` has at least one item. This passes trivially until Task 6 adds the first file.

- [ ] **Step 2: Run them and see them fail.** Run: `pnpm test`. Expected: FAIL.

- [ ] **Step 3: Implement.** Run `pnpm add @next/mdx@16.4.6 @mdx-js/loader @mdx-js/react @types/mdx remark-frontmatter remark-mdx-frontmatter rehype-slug github-slugger`. Confirm no peer warnings, and report any. Write the config, the loader and `mdx-components.tsx`. There is no route yet: a dynamic route with no slugs fails a static export, so Task 6 adds the route with its first file.

- [ ] **Step 4: Run the tests and a build.** Run: `pnpm install --frozen-lockfile && pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm budget`. Expected: all PASS, the home page unchanged, and the budget figure unchanged (140.1 kB).

- [ ] **Step 5: Commit.** Commit: `feat: add MDX support and the case-study loader`.

---

### Task 6: The case-study page

**Files:**
- Create: `content/work/cite-check-report.mdx`, `app/work/[slug]/page.tsx`, `app/work/[slug]/page.module.css`, `components/CaseStudyIntro.tsx`, `components/CaseStudySummary.tsx`, `components/BackCard.tsx` with modules, `tests/e2e/case-study.spec.ts`
- Modify: `content/site.ts`, `tests/unit/content.test.ts`, `tests/unit/export.test.ts`, `budget.json`, `lighthouserc.mobile.json`, `lighthouserc.desktop.json`, `tests/e2e/a11y.spec.ts`
- Test: `tests/unit/CaseStudyIntro.test.tsx`, `tests/unit/CaseStudySummary.test.tsx`, `tests/unit/BackCard.test.tsx`

**Interfaces:**
- Consumes: everything from Tasks 2–5.
- Produces:
  - `site.caseStudy = { titleSuffix, back: { href: '/#work', label }, more: { label, kicker }, summaryLabel, summary: { problem, built, outcome }, navHeading, backToTop }` (labels from the approved review file).
  - `CaseStudyIntro({ frontmatter })`: `<header id="top">` with the back link (`<a href={withBasePath(site.caseStudy.back.href)}>` with `Arrow direction="left"`), the kicker, `<h1 id="case-study-title">`, the lede, and a `dl` of meta items. An item with `href` renders its value as a link.
  - `CaseStudySummary({ summary })`: `<section aria-label={site.caseStudy.summaryLabel}>` with three cards, each an `h2` label and a `p`.
  - `BackCard()`: `<nav aria-label={site.caseStudy.more.label}>` holding one link to `withBasePath(site.caseStudy.back.href)`, with the kicker, the label and `Arrow direction="left" size={22}`.
  - The page: `generateStaticParams()` returns `caseStudySlugs().map(slug => ({ slug }))`. `dynamicParams = false`. `generateMetadata` gives the title `frontmatter.title + site.caseStudy.titleSuffix` and the description `frontmatter.lede`. The body is `<article aria-labelledby="case-study-title" className="container">` holding the intro, `Figure` (from `frontmatter.figure`), the summary, then a layout `div` with `CaseStudyNav` (items from `sectionsFromSource`) and `<div className={styles.prose}><Content /></div>`. `BackCard` follows the article, inside `.container`.

- [ ] **Step 1: Write the content files from the approved review file.** `content/work/cite-check-report.mdx`: the frontmatter (every string double-quoted), then the body. Headings are `##`. Steps, decisions, milestones and results use the Task 3 components, with each body on its own lines inside the tags. Add the `site.caseStudy` strings. Copy every approved string exactly: apostrophes, dashes, arrows, `~` and `+` match the review file character for character.

- [ ] **Step 2: Write the failing tests**
  - `content.test.ts`: the firm-count rule also scans the raw text of every `content/work/*.mdx`. Every file's frontmatter passes `parseFrontmatter` (parse the frontmatter block with the `yaml` package, added as a dev dependency so the import is explicit).
  - Unit tests for the intro (back link `href` is `/#work` with no base path set, h1 id, meta `dt`s in order, the Press value is a link with its `href`), the summary (named region, three `h2`s in order) and the back card (nav name, link `href`, kicker and label text). Fixture frontmatter only.
  - `export.test.ts`:
    - `out/work/` holds exactly `['cite-check-report']`.
    - `out/work/cite-check-report/index.html` has one `<h1`, with the frontmatter title; one `main` with `id="main"` and the skip link (add the page to the existing loop); and every `img` meets the attribute rule (loop over both pages). It has exactly one `<img`, the cleared screenshot.
    - Nav integrity: the nav's `href="#…"` values equal, in order, the ids of the `<h2 id>`s inside the prose, and there are six.
  - `tests/e2e/case-study.spec.ts`:
    - **Entrance:** at 1280×800, the kicker, h1, lede and meta row each have one running animation matching `/rise/`, with delays `0s`, `0.08s`, `0.16s`, `0.24s`. Under reduced motion, `document.getAnimations().length` is 0 straight after load, and all four have `opacity` `1`.
    - **Layout at 1280×800:** the nav and the prose sit side by side (equal top offset, nav left of prose). The prose is no wider than 720px. The figure's image is 800px wide (±1). At 390×844 the nav is above the prose and is `position: static`.
    - **No sideways scroll** at 320, 390, 899, 900 and 1440: `scrollWidth <= clientWidth` on the document.
    - **Result values on one line** at 1440, 1280, 900, 899, 390 and 320: each value's height is under 1.5× its line height, and its `scrollWidth` is at most its card's content width.
    - **Touch targets:** `expectTouchTargets` on the intro header, the nav and the back card, at both viewports. The counts are pinned once measured.
    - **Back links:** the intro back link and the back card both go to the home page's `#work` section.
  - `a11y.spec.ts`: add `'/work/cite-check-report/'` to `PAGES`, and an axe run at 390×844 for it in both themes.

- [ ] **Step 3: Run them and see them fail.** Run: `pnpm test && pnpm build && pnpm test:build && pnpm test:e2e:chrome`. Expected: the new tests FAIL (the build fails until the route exists).

- [ ] **Step 4: Implement**, values from the design. Intro: padding 40px 0; back link `inline-flex`, gap 8px, at least 44px high, 15px, muted, no underline; kicker 32px above, 16px below, mono 13px, 0.06em, uppercase, muted; h1 `clamp(42px, 6vw, 80px)`, leading 1.02, 600, tracking -0.04em; lede 24px above, max-width 760px, `clamp(19px, 1.8vw, 23px)`, leading 1.5, muted; meta `dl` 48px above, padding 24px 0, top and bottom borders, a grid of `repeat(auto-fit, minmax(min(100%, 190px), 1fr))` with a 24px gap; each item a column with a 6px gap, the `dt` a mono 12px label, the `dd` 16px/500 (the Press link `inline-flex`, 44px high, underline offset 4px). Rise on the kicker, h1, lede and `dl` with `--rise-delay` 0, 80, 160 and 240ms. Summary: a grid of `repeat(auto-fit, minmax(min(100%, 280px), 1fr))`, gap 16px, 80px below; cards padding 24px, radius 16px, border, `var(--surface)`; the `h2` a mono 12px/500 label, 10px below; the `p` 17px/1.55. Layout: a wrapping flex row, gap 48px 80px, `align-items: flex-start`; the nav `flex: 1 1 200px`; the prose `flex: 999 1 560px; min-width: 0; max-width: 720px`, 18px/1.7. Prose: `> h2` 30px, leading 1.2, 600, tracking -0.025em, margin `72px 0 16px` (the first `0 0 16px`), `scroll-margin-top: 32px`; `> p` margin 0, `> p + p` 16px above; `a` in `var(--accent)` with underline offset 4px. `#top` also has `scroll-margin-top: 32px`. Back card: 96px above; the link a wrapping flex row, `space-between`, gap 12px, padding 28px, radius 18px, border, `var(--surface)`, `var(--ink)`, no underline; the kicker a mono 12px label; the label 22px/600, tracking -0.02em; the arrow in `var(--accent)`.

  Gates: `budget.json` `pages` gains `"work/cite-check-report/index.html"`. Both Lighthouse configs list `["/", "/work/cite-check-report/"]`.

- [ ] **Step 5: Run every gate.** Run: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:build && pnpm check:links && pnpm budget && pnpm test:e2e:chrome && pnpm lighthouse && pnpm test:base-path`. Expected: all PASS, with Lighthouse 0.95+ on both pages, mobile and desktop. Record the budget figure for both pages. If the case study's mobile performance drops below 0.95, report the numbers; do not change a threshold or the lazy-loading rule without Brian.

- [ ] **Step 6: Commit.** Commits: `feat: add the Cite Check Report case study content`, `feat: add the case-study page`, `test: add the case study to the budget, Lighthouse and axe gates`. The content commit comes with the page, or after it, so that every commit builds. The reviewer checks every string in the MDX file and `site.caseStudy` against the review file, character for character, and reports any difference as blocking.

---

### Task 7: Nav behaviour in the browser

**Files:**
- Test: `tests/e2e/case-study-nav.spec.ts`

**Interfaces:**
- Consumes: the page from Task 6 and `hydrated` from `tests/e2e/hydration.ts`.

- [ ] **Step 1: Write the tests** (1280×800 unless stated; wait for `hydrated(nav link)` and `document.fonts.ready`):
  - **Initial:** the first link is current, and only one link has `aria-current`.
  - **Scroll:** scroll so that "How I built it"'s heading top is 100px from the viewport top. `expect.poll` gives that link as current.
  - **Click during smooth scroll:** install a `MutationObserver` that records every `aria-current` change, then click "A year of iteration" from the top of the page. The link is current straight away. Once `scrollY` has been stable for 300ms, the recorded sequence holds only that link, and its heading's top is 32px (±2), unless the page bottomed out first.
  - **Bottom:** scroll to the bottom. The last link is current.
  - **Deep link:** `goto('/work/cite-check-report/#key-decisions')`. After hydration "Key decisions" is current.
  - **Keyboard:** focus the "Key decisions" link and press Enter. The URL hash is `#key-decisions`, and that link becomes current. The next Tab focuses an element after the heading in document order.
  - **Back to top:** click it. The intro is in view and the first link is current.
  - **Sticky:** after scrolling to "Results", the nav's top is 32px (±1). At 390×844, after the same scroll, the nav is out of view (not sticky).
  - **Reduced motion:** with `reducedMotion: 'reduce'`, `scroll-behavior` on `html` is `auto`, and clicking "Results" puts its heading at the target within one animation frame.
  - **No JavaScript** (`test.use({ javaScriptEnabled: false })`): six links with the expected `href`s, no `aria-current` anywhere, and the intro's computed `opacity` is `1` once animations end. Clicking a link changes the hash.

- [ ] **Step 2: Run them.** Run: `pnpm build && pnpm test:e2e:chrome`. Expected: PASS against Task 4's implementation. A failure here is a real bug: fix it in `CaseStudyNav` with a `fix:` commit and a unit test that reproduces it. Never weaken the e2e assertion. Firefox and WebKit run in CI only.

- [ ] **Step 3: Commit.** Commit: `test: cover the On this page nav in the browser`.

---

### Task 8: The featured card link and sharp images on the case study

**Files:**
- Modify: `content/projects.ts`, `content/site.ts`, `components/WorkCard.tsx`, `components/WorkCard.module.css`, `tests/unit/content.test.ts`, `tests/unit/WorkCard.test.tsx`, `tests/e2e/images.spec.ts`

**Interfaces:**
- Consumes: `caseStudySlugs()`.
- Produces: `Project.caseStudy?: string` (a slug). `site.work.caseStudyLabel` and `site.work.caseStudyShortLabel` (approved in Task 1). The featured project has `caseStudy: 'cite-check-report'`.

- [ ] **Step 1: Write the failing tests**
  - `content.test.ts`: every `caseStudy` slug is in `caseStudySlugs()`. Only the featured project has one.
  - `WorkCard.test.tsx`: the featured card's first link is the case-study link, `href="/work/cite-check-report/"`, containing both labels (the design shows the short one on phones) and a right arrow, before the Business Insider link. No other card has it.
  - `images.spec.ts`: loop the existing checks over `['/', '/work/cite-check-report/']`, keeping the About assertion for `/` only. Add a 1440×900 size. On the case study, also assert the image's `clientWidth` is at most 800.

- [ ] **Step 2: Run them and see them fail.** Run: `pnpm test && pnpm build && pnpm test:e2e:chrome`. Expected: the new tests FAIL.

- [ ] **Step 3: Implement.** The link is `next/link` with `href={`/work/${project.caseStudy}/`}`, placed first in `.links`, in `var(--accent)` at weight 600, with `Arrow direction="right"`. The long and short labels swap at the breakpoint, as the footer's do. The Business Insider link becomes `var(--muted)` at weight 500, as in the design.

- [ ] **Step 4: Run the tests.** Run: `pnpm test && pnpm lint && pnpm typecheck && pnpm build && pnpm test:build && pnpm check:links && pnpm test:e2e:chrome && pnpm test:base-path`. Expected: all PASS. The link checker now resolves the case-study link under both base paths.

- [ ] **Step 5: Commit.** Commits: `feat: link the featured card to its case study`, `test: check case-study images are sharp at 2x`.

---

### Task 9: Docs, full verification and the pull request

**Files:**
- Modify: `docs/design.md`, `docs/superpowers/specs/2026-11-29-portfolio-site-design.md` (one row)

- [ ] **Step 1: Update the docs.** `docs/design.md`: replace "Not yet built" for stage 4 with the case study: the page structure, the intro and meta row, the figure and its 800px cap, the summary cards, the prose styles, the five MDX components and `Note`, the nav (sticky, scroll-spy threshold, click lock, bottom rule, no-JS and reduced-motion behaviour), the back card, how to add a case study (one MDX file: the frontmatter fields, and the rule that `##` headings become the nav), and the shared `rise`. In the spec's content-rules table, the "How the image is shown" row's last sentence becomes the settled layout: "On the case study, centred in a full-width panel at up to 800 CSS px, a true 2x of the 1600px file." Change nothing else in the spec. Check both against the private content notes before committing.

- [ ] **Step 2: Full-page screenshots.** The controller captures the case study at 1440, 1280, 900, 899, 390 and 320 in both themes with a Playwright script on installed Chrome, saved outside the repo, and checks them for layout faults before the review.

- [ ] **Step 3: Run every gate locally.** Run: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:build && pnpm check:links && pnpm budget && pnpm test:e2e:chrome && pnpm lighthouse && pnpm test:base-path && pnpm build`. Expected: all PASS. Lighthouse 0.95+ in all four categories on both pages, mobile and desktop. Paste the real output.

- [ ] **Step 4: Commit, then run the whole-branch review.** Commit: `docs: describe the case study`. Run a whole-branch review on the most capable model, against this plan and the spec, leaving `pnpm-lock.yaml` and binary files out of the diff. It also checks every content string against the approved review file. Fix real findings in one wave of `fix:` commits, re-run Step 3, and run a scoped re-review.

- [ ] **Step 5: Push and open the PR.** With Brian's go-ahead, push. Open a PR titled `Stage 4: case study`. The body links this plan and lists: what was built; the footer-lede commit it carries; the tests and gates added; the budget figures against the 154 kB cap; the local Lighthouse scores; what was verified locally (Chromium) and what only CI verifies (Firefox, WebKit); the decisions above, for Brian to look at. It ends with the standard generated-with line. Expected: `checks` passes. Fix real failures with `fix:` commits, never by loosening a gate.

- [ ] **Step 6: Hand to Brian.** Run `pnpm build && pnpm preview` and give Brian the PR link and `http://localhost:4173/work/cite-check-report/`. He reviews and merges. After the merge, watch the deploy and confirm on the live `github.io` page: the case study renders in both themes and on a phone width, the nav highlights while scrolling, the featured card's link reaches it under the base path, the image loads as AVIF, and there are no failed requests or console errors.

---

## Done when

- Brian has approved every piece of case-study copy, merged the PR with `checks` green, and the deploy has passed.
- The live case study matches the approved design apart from the content changes and decisions this plan lists, in both themes, from 320px up.
- `ThemeToggle`, `MobileMenu`, `EmailButton` and `CaseStudyNav` are the only client components. Both pages are under the JavaScript cap, and Lighthouse is 95+ on both.
- Adding a second case study needs only a new file in `content/work/`.
- No excluded figure, private screenshot or month-by-month iteration list is in the repo or its history.
