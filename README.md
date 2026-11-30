# bbyrne.com

The portfolio site of Brian Byrne, senior front-end and full-stack engineer.

## Live site

The site is at <https://babyrne.github.io/bbyrne.com/>.

## Status

Being built in five stages, each from a written plan and merged through a reviewed pull request.

## How it is being built

- [Design spec](docs/superpowers/specs/2026-11-29-portfolio-site-design.md): what the site is, why, and the alternatives considered
- [Design system](docs/design.md): tokens, theme behaviour, layout and components
- [Stage plans](docs/superpowers/plans/): one test-first plan per stage

## Commands

- `pnpm dev`: run the site locally
- `pnpm test`: run the unit tests
- `pnpm images`: generate the AVIF and WebP variants in `public/images/` from `assets/images/` (`dev` and `build` run it)
- `pnpm build`: build the static site into `out/`
- `pnpm preview`: serve the built site locally
- `pnpm lint`: lint the code
- `pnpm typecheck`: type-check the code
- `pnpm test:e2e`: run the browser tests against `out/`
- `pnpm budget`: check the JavaScript size budget against `out/`
- `pnpm lighthouse`: run Lighthouse against `out/`
- `pnpm check:links`: check that every root-relative link in `out/` resolves
- `pnpm test:base-path`: build under the Pages base path and check the links.
  This leaves a base-path build in `out/`, so rebuild before previewing.

Run `pnpm build` before `pnpm preview`, `pnpm test:e2e`, `pnpm budget`,
`pnpm lighthouse` and `pnpm check:links`.

## Licence

MIT for the code. Site content is all rights reserved. See [LICENSE](LICENSE).
