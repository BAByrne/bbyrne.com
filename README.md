# bbyrne.com

The portfolio of Brian Byrne, a senior front-end and full-stack engineer. It's live at <https://bbyrne.com>.

The site is for recruiters and hiring managers. In a few seconds it should say what I do, show work that shipped at scale, and put my résumé and email one click away. The repo is for engineers. It's a work sample: how I plan, test and review, and how I direct AI agents to build to that standard.

## What's on the site

- A home page: selected work, impact in numbers, about, skills and contact.
- One case study, [Cite Check Report](https://bbyrne.com/work/cite-check-report/), written in MDX.
- Light and dark themes. Every page works from a keyboard and down to 320px wide, and nothing animates for visitors who ask for reduced motion.

## Stack, and why

| Choice                                                        | Why                                                                                                |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Next.js (App Router) and TypeScript, exported as static files | The framework the roles I'm aiming for use, with no server to run                                  |
| GitHub Pages, deployed by GitHub Actions                      | Static hosting beside the code. Every merge to `main` deploys                                      |
| CSS Modules and one token file                                | Plain, scoped CSS. Both themes come from the same tokens                                           |
| Geist, self-hosted through `next/font`                        | No third-party font request and no layout shift                                                    |
| MDX for case studies                                          | The writing stays in Markdown and the layout stays in components. A new case study is one new file |
| A `sharp` image pipeline                                      | AVIF and WebP at 1x and 2x. It refuses to upscale, so no image is blurry                           |
| Vitest, Testing Library, Playwright, axe and Lighthouse CI    | Unit, browser, accessibility and performance checks on every pull request                          |

## How this was built

I built the site with Claude Code. I treat that as part of the work sample, not something to hide: AI agents wrote most of the code, and I made the decisions and reviewed the result.

- **Spec first.** The [design spec](docs/superpowers/specs/2026-11-29-portfolio-site-design.md) records what the site is, who it's for, the alternatives I turned down and the content rules. Lines Claude decided are marked "(Claude's call)". Everything else is my decision.
- **A test-first plan per stage.** There were five stages: foundation and gates, design system, home page, case study, and finally SEO, analytics and launch. Each [plan](docs/superpowers/plans/) was committed before any of its code.
- **One agent per task, then a separate reviewer.** Each task was built by one agent and checked against its plan by another. The whole branch then got a final review on the most capable model.
- **One reviewed pull request per stage.** I reviewed each one against a local production build before merging it. Changes I asked for are their own commits.
- **Copy approved by hand.** I approved every line that describes an employer before it was committed, and it was checked against my résumé.

Commits keep their agent co-author lines and their real timestamps. The [design system notes](docs/design.md) describe the tokens, themes, layout and components.

## Quality gates

Every pull request must pass these checks in CI:

- formatting, lint, strict type checks and commit-message lint;
- unit tests, and tests of the built pages;
- a check of every link, with and without the Pages base path;
- a JavaScript budget of 154 kB gzipped per page, for first-party code;
- Playwright in Chromium, Firefox and WebKit, including axe in both themes;
- Lighthouse at 95 or more in every category, on mobile and desktop.

When a check fails, the code changes, not the check.

## Analytics and privacy

The live site uses Google Analytics 4. It loads only after the first interaction, such as a scroll, tap or key press, so it stays out of the first load. It records page views and three actions: downloading the résumé, clicking or copying the email address, and opening LinkedIn or GitHub. Local builds and tests never load it.

There is no cookie banner. Google Analytics sets first-party cookies, and visitors from the EU or UK should be asked for consent before that happens. The site is aimed at US recruiters, so this is a known gap that I accept.

## Run it locally

You need Node 22 and pnpm.

    pnpm install
    pnpm dev

- `pnpm dev`: run the site locally
- `pnpm test`: run the unit tests
- `pnpm images`: generate the AVIF and WebP variants in `public/images/` from `assets/images/` (`dev` and `build` run it)
- `pnpm og`: render the link-preview cards and the touch icon into `public/` (`dev` and `build` run it)
- `pnpm build`: build the static site into `out/`
- `pnpm preview`: serve the built site locally
- `pnpm lint`: lint the code
- `pnpm typecheck`: type-check the code
- `pnpm test:build`: test the built pages in `out/`
- `pnpm test:e2e`: run the browser tests against `out/`
- `pnpm budget`: check the JavaScript size budget against `out/`
- `pnpm lighthouse`: run Lighthouse against `out/`
- `pnpm check:links`: check that every root-relative link in `out/` resolves
- `pnpm test:base-path`: build under the Pages base path and check the links. This leaves a base-path build in `out/`, so rebuild before previewing.

Run `pnpm build` before `pnpm preview`, `pnpm test:build`, `pnpm test:e2e`, `pnpm budget`, `pnpm lighthouse` and `pnpm check:links`.

## Licence

MIT for the code. The site's content (writing, photos and the résumé) is all rights reserved. See [LICENSE](LICENSE).
