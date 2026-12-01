# bbyrne.com portfolio site: design

Date: 2026-11-29
Status: approved by Brian on 2026-11-29

Lines marked **(Claude's call)** were decided by Claude during the brainstorm and not explicitly agreed by Brian. Everything else is Brian's decision or comes from his original plan.

## Intent

A static portfolio for Brian Byrne, a senior front-end / full-stack engineer looking for senior and staff roles. It has two audiences:

- **Recruiters and hiring managers** on the site. Within 10 seconds they should know: senior engineer, strong UI and design-systems depth, shipped real products at scale, and how to get the résumé or get in touch.
- **Engineers reviewing the public repo.** The repo is a work sample. It should be easy to read, well tested and fast, and it should show how well Brian directs AI agents: clear specs, test-first plans, enforced quality gates and a reviewed PR trail.

Brian's position on AI: AI-driven workflows are normal now, so the repo is open about being built with Claude Code and treats that as a strength. The human judgment (decisions, rejected alternatives, review comments) must be visible, so nobody concludes he only typed prompts.

## Goals

- Lighthouse 95+ in every category on the home page and the case study, mobile and desktop.
- WCAG AA in both themes, semantic headings, visible keyboard focus, touch targets of at least 44px.
- Changing a skill, stat, project or line of copy is a one-file edit in `content/`.
- The shipped pages match the approved design, apart from the content changes listed below.
- The repo history tells a clear story: spec, then one plan and one reviewed PR per stage, with tests arriving alongside the features they cover.
- Built in one or two days, starting 2026-11-29.

## Non-goals

- No CMS, blog or contact form.
- No second case study yet. The structure must make adding one a single new MDX file.
- No server. The output is plain static files.
- No pretence of a hand-written, week-long commit history. Commits land when they happen.

## Anti-goals

These would make the project a failure even if the site works:

- Publishing anything that is not already public or not Brian's to publish (see Content rules).
- A history that hides the AI workflow, or one where tests are bolted on at the end while the site advertises TDD.
- A blurry or stretched image anywhere on a front-end engineer's portfolio.
- Changing anything on the domain other than the website's own records.

## Constraints

- **Design reference is private.** The approved design (screenshots, HTML previews, canvas source, tokens, assets) is kept outside the repo. It contains material that is not cleared for publication, baked into the page renders and previews, so it must never be committed. Agents read it locally. Only `tokens.css`, the two headshots and a written description of the design go into the repo.
- **Local tooling:** Node 22 LTS, pnpm. Local runs use one browser; GitHub Actions runs all three and is the source of truth for the full checks **(Claude's call)**.
- **Hosting is GitHub Pages**, so there are no custom response headers, no redirects and no server-side image optimisation.
- **The domain is already in use.** Only the website's own records change at cutover.
- **Existing site stays live** until the DNS switch in stage 5.

## Content rules

The rule: publish only what is already public, or what describes Brian's own work rather than an employer's business.

| Item | Decision |
| --- | --- |
| Cite Check screenshots | Use only the Cite Check Report screenshot Brian cleared on 2026-11-29, the original of the image Business Insider published. The captures in the private design reference must not be used. |
| How the image is shown | On the home page, at the design's size in the featured card's framed panel (Brian's decision, 2026-11-29; this replaces the earlier small-thumbnail rule). The card keeps its link to the Business Insider article. On the case study, centred in a full-width panel at up to 800 CSS px, a true 2x of the 1600px file. |
| Second case-study figure ("flags") | Dropped. No public image exists. |
| User count | "16,000+ users" stays. |
| Firm count | Stated only as "thousands of firms" everywhere: hero lede, featured card, case-study results. The design's more specific figure is not used. |
| Reports count | "~7,500 reports generated in the first year", with no qualifying clause. |
| V1 timing | "3–4 wks, from assignment to v1 in production" stays. |
| "A year of iteration" section | Kept, but the month-by-month feature list is softened to a shorter summary **(Claude's call; Brian to confirm when reviewing the copy)**. |
| Work card 02 | The design's Clearbrief platform card is removed. In its place: **Live Tail at AWS** (Brian's decision). Brian designed and implemented the Live Tail table in the CloudWatch Logs console, giving it the features it needed while keeping it performant when hundreds of log events per second arrive and must be shown on screen. The card uses the same Problem / Built / Outcome shape as the others. Supporting facts may be taken from the résumé: real-time view of incoming logs, launched June 2023, filtering, interactive rows in virtualized lists, front-end point person for its WebSocket communication. Final wording goes through Brian's copy review. |
| Card order | 01 Cite Check Report (featured), 02 Live Tail, 03 Log Group Selector, 04 Vieux component library **(Claude's call)**. |
| Impact stats | Kept as designed. Coverage, incidents and CI time are Clearbrief figures. |
| Leadership stat caption | "Led 5 and mentored 4, at Clearbrief and Vieux", as designed. This matches the résumé. |
| Log Group Selector card | May add one cited, public line about CloudWatch's scale as context. It must not read as Brian's own result. |
| Footer credit | "Built with Next.js, TypeScript and Claude Code", linking to the repo **(Claude's call)**. |

All copy lives in `content/`, so any of this can change after the build with a one-file edit.

**Review before anything is public (Claude's call).** The repo is public from stage 1, so nothing can be cleanly withdrawn once committed. Therefore:

- All copy that describes an employer (work cards, impact stats, the whole case study) is shown to Brian in the working session and approved before it is committed. This covers details the table above does not list, such as who was involved, customer concerns and sales usage. The default for unlisted details is "keep as designed", subject to that review.
- This spec, the stage plans and `docs/design.md` follow the same content rules as the site. They never quote a figure or detail the rules exclude. Specifics that cannot be public are kept in a notes file in the private design reference folder.
- No placeholder copy or stub files are committed for items still needed from Brian. The task waits, or the element is left out until the real item is in hand.

## Approaches considered

**A. Five stages in order, one PR each (chosen).** Sub-agents build each stage task by task, test-first, with a review pass. Brian reviews each PR against a live preview and merges. Slowest of the three but still inside two days. The history reads as a clean story and every stage must pass gates that already exist.

**B. Foundation first, then home, case study and SEO in parallel.** Faster, but all three share the header, footer, buttons and tokens. That means merge conflicts, drifting versions of shared components and a history that is harder to follow.

**C. One large build with gates added at the end.** Fastest, but no PR trail and tests arrive last. It works against the reason the repo is public.

Brian chose A. The site is small enough that parallel work saves little, and the trail matters more than the hours.

## Stack

From Brian's plan, unchanged unless noted.

| Concern | Choice |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript, `output: 'export'`, `trailingSlash: true` |
| Hosting | GitHub Pages, deployed by GitHub Actions |
| Styling | `tokens.css` + CSS Modules |
| Fonts | `geist` package through `next/font`, self-hosted |
| Images | Build script using `sharp` to produce AVIF/WebP at 1x/2x |
| Case study content | MDX through `@next/mdx`, with frontmatter for the meta row |
| Package manager | pnpm |
| Unit tests | Vitest + Testing Library |
| End-to-end and accessibility | Playwright + axe |
| Performance gate | Lighthouse CI, failing a PR below 95 |
| Commit hygiene | commitlint (Conventional Commits) + lefthook |
| Dependencies | Dependabot |
| Analytics | Google Analytics 4 (Brian's decision) |

**Analytics details (Claude's calls unless noted):**

- The GA script loads only in the production build, only on the site's own hosts, and only after the page is idle or the visitor first interacts, so it stays out of the Lighthouse-measured load. It uses the Google tag format Brian chose: the tag script and `gtag('js', …)`, with no `gtag('config', …)` command (Brian's decision). Local builds, tests and Lighthouse CI run on `localhost`, where the tag never loads, so the Lighthouse 95+ gate with analytics switched on is checked once against the live site at launch.
- The measurement ID lives in `content/site.ts`. With no ID set, no analytics code is emitted.
- Page views only, plus three events: `resume_download`, `contact_email` (a click or a copy) and `profile_click` (LinkedIn or GitHub), each with the placement it came from (header, hero or footer). These answer the question the site exists for: did a visitor take a hiring action.
- No cookie banner. GA sets first-party cookies, and visitors from the EU or UK strictly require consent before that. The audience is US recruiters, so this is accepted as a known gap and stated in the README. Brian has agreed to this.
- The JavaScript budget counts first-party code only. The GA script is third-party and excluded from the cap.
- Tests must not send real analytics hits.

Astro was considered in the original plan and rejected: Next.js is the hiring signal for the roles targeted.

## Site structure

**Home (`/`)**: header (BB mark, name, nav, theme toggle, Résumé button), hero (availability pill, h1, lede, buttons, "Most recently / Before / Earlier" strip), selected work (four cards), impact (four stat cards), about (portrait, bio, three facts), skills (five groups), footer (email split button, résumé, LinkedIn, GitHub).

**Case study (`/work/cite-check-report/`)**: header, back link, kicker, h1, lede, meta row, figure, Problem/Built/Outcome cards, "On this page" nav beside the article (Context, My role, How I built it, Key decisions, A year of iteration, Results), back card, footer.

**Client components (the only JavaScript shipped beyond the framework):**

1. Theme toggle: light/dark, remembered per visitor, set by a small inline script before first paint.
2. Email split button: `mailto:` on the left, copy on the right, with a "Copied" state for 2 seconds that is announced to screen readers.
3. Case study nav: sticky at 900px and wider, highlights the section in view, a clicked item stays selected during the scroll, and the last item wins at the bottom of the page.
4. Mobile menu: a disclosure button with `aria-expanded` **(Claude's call to count it as a fourth; the original plan listed three)**.

**Responsive behaviour:** one responsive page built from the desktop layout. The 390px mobile mock supplies the small-screen choices (stacked cards, 2×2 stats, three-up button row, menu button). The case study on phones was not mocked: it follows the same stacking rules, and the nav sits above the article and is not sticky. Works at 320px with no horizontal scroll.

**Known design fix:** impact numbers wrap at 1440px. Keep each on one line by trimming the stat size a step or using `white-space: nowrap`.

## Project layout

```
app/          layout, home page, work/[slug], sitemap, robots
components/   Header, Hero, WorkCard, StatCard, About, Skills, Footer, Button,
              ThemeToggle, EmailButton, CaseStudyNav, MobileMenu
content/      site.ts, projects.ts, stats.ts, skills.ts, work/cite-check-report.mdx
styles/       tokens.css, globals.css
public/       brian-byrne-resume.pdf, generated images, link-preview cards and touch icon
scripts/      images.ts, og.ts (link-preview cards and touch icon, rendered before the build)
tests/        unit/, e2e/
docs/         superpowers/specs/ (this file), superpowers/plans/ (one per stage),
              design.md (written description of the design, no private images)
```

MDX components for the case study: `<Figure>`, `<Steps>`, `<Decision>`, `<Timeline>`, `<Stats>`. The nav is built from the file's `##` headings.

## Principles

- Server components by default.
- Components never hard-code copy that might change.
- Motion is CSS only, short, and fully off under `prefers-reduced-motion`, including smooth scrolling.
- Budgets fail the build: Lighthouse 95+ and a cap on total JavaScript.
- No year-specific wording ("since 2019", not "for seven years"). The footer reads "© Brian Byrne".
- No carousels, skill bars, stock art or autoplay video.

## How the repo shows the AI workflow

- `docs/superpowers/specs/` holds this design. `docs/superpowers/plans/` holds one test-first plan per stage. Both are committed before the work they describe.
- One branch and one PR per stage. The PR description links its plan and summarises what was built and verified.
- Brian reviews every PR. His comments and any requested changes stay in the trail.
- GitHub Pages serves one deployment, from `main`, so there are no per-PR previews. Brian reviews each PR against a production build of the branch served locally. The `github.io` address shows the result after merge **(Claude's call)**.
- Commits keep their agent co-author lines and real timestamps.
- `fix:` commits are written only for problems actually found.
- The README has a short "How this was built" section linking to the spec and plans.

## Stages

Each stage is one branch, one plan and one PR. Every stage after the first must pass all the gates set up in stage 1.

1. **Foundation and gates.** Scaffold, static export, strict TypeScript, ESLint, Prettier, commitlint and lefthook, Vitest and Playwright harness, axe, Lighthouse CI, JavaScript budget, checks workflow, and deploy to the `github.io` address. A placeholder page is enough to prove every gate runs.
2. **Design system.** Tokens, self-hosted Geist, light/dark theme with the no-flash script, Button and LinkButton, header and footer shell, mobile menu, focus styles.
3. **Home page.** Typed content files, hero, work cards, impact stats, about, skills, footer with the email split button, entrance and hover motion, image pipeline for the headshot.
4. **Case study.** MDX support, the route and layout, MDX components, the Cite Check Report content with the content rules applied, the "On this page" nav.
5. **SEO, analytics, docs and launch.** Google Analytics, metadata, sitemap, robots, generated Open Graph image, Person structured data, favicon, README, Dependabot, tag `v1.0.0`, then the domain switch.

## Launch (stage 5)

Until this stage the site is served at the `github.io` project address. That requires a base path during stages 1–4, which is removed when the custom domain is added **(Claude's call; the builder may instead name the repo so no base path is needed)**.

- Public repo `bbyrne.com` under Brian's GitHub account. MIT licence for code. Content (writing, photos, résumé) is all rights reserved.
- Pages source set to GitHub Actions.
- The custom domain is added and HTTPS enforced at cutover.
- The cutover steps (domain and DNS) follow a private runbook that is not part of this repo. They change the website's records only.
- The previous site is retired after cutover.

Domain and DNS changes are Brian's actions, or done only with his explicit go-ahead at the time.

## Definition of done

- Lighthouse 95+ in all four categories on home and case study, mobile and desktop.
- axe reports no violations in either theme.
- Full keyboard pass: visible focus everywhere, skip link, nav and menu usable without a mouse.
- Works at 320px wide with no horizontal scroll.
- Reduced motion turns off all animation and smooth scrolling.
- The Open Graph preview looks right when the URL is pasted into LinkedIn and Slack.
- The résumé link downloads the current PDF.
- No private screenshot or uncleared figure appears anywhere in the repo or its history.
- The README explains what the site is, why it is built this way, how it was built and how to run it.

## Needed from Brian

- A Google Analytics 4 measurement ID (`G-…`) for bbyrne.com, needed by stage 5.
- Nothing further for the résumé: Brian supplied it on 2026-11-29 (two pages, selectable text). It is copied into `public/` as `brian-byrne-resume.pdf` in stage 2. Site copy and the résumé must agree wherever they state the same fact.
- Approval of all employer-related copy before it is committed, including the new Live Tail card (stage 3) and the softened "A year of iteration" section (stage 4).

The LinkedIn URL, GitHub handle, email address and Business Insider article URL are already in the design source.

## Open items

- **Portrait resolution.** Resolved 2026-11-29: Brian supplied a wider original, so the portrait source is 1024×1280 and is served at a true 2x.

## Left to the builder

- Exact versions of Next.js and other dependencies (current stable).
- How the JavaScript budget is measured and what the cap is, provided it would catch an accidental fifth client component.
- Component internals, CSS Module structure and test file organisation.
- Whether the favicon and Open Graph image are generated in code or drawn as static assets, provided they match the BB mark and tokens.
- How the image pipeline is wired into the build.
