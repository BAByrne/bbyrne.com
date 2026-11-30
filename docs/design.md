# Design system

This describes what is built in stage 2: the tokens, the layout shell, the theme, and the shared components. The source of truth is the code. Where a value is listed here, it comes from `styles/tokens.css`, `styles/globals.css` or a component's CSS Module.

Styling is CSS Modules plus two global files, `styles/tokens.css` and `styles/globals.css`. There is no utility framework, no CSS-in-JS and no inline `style` prop. Every visible string and every URL lives in `content/site.ts`, and components read from it.

## Colour

Light is the default. Dark applies through a `dark` class on `<html>`. Both themes define the same eight tokens.

| Token         | Light     | Dark      | Used for                                                  |
| ------------- | --------- | --------- | --------------------------------------------------------- |
| `--bg`        | `#f6f6f4` | `#0d0e11` | Page background                                           |
| `--surface`   | `#ffffff` | `#16171b` | Raised surfaces, such as the skip link                    |
| `--ink`       | `#121214` | `#ececee` | Primary text, borders on hover, the logo mark background  |
| `--muted`     | `#55555e` | `#a1a1aa` | Secondary text and idle nav links                         |
| `--line`      | `#e2e2dd` | `#2a2b31` | Hairline borders and dividers                             |
| `--chip`      | `#ecece8` | `#1e1f24` | Small tag backgrounds (tokenised, first used in stage 3)  |
| `--accent`    | `#2f49e8` | `#8c9bff` | Primary buttons, hover colour for links, the focus ring   |
| `--on-accent` | `#ffffff` | `#0d0e11` | Text and icons on an accent background                    |

Contrast notes:

- Light: `--muted` on `--bg` is 6.8:1 (AA). `--accent` on `--bg` is 6:1. White text on `--accent` is 6.5:1.
- Dark: `--muted` on `--bg` is 7.5:1. `--accent` on `--bg` is 7.5:1.

`color-scheme` is set to `light` or `dark` with the theme, so form controls and scrollbars match.

## Type

Two families, both from the `geist` package through `next/font`: Geist for text and Geist Mono for labels and small details. The layout puts the generated variables `--font-geist-sans` and `--font-geist-mono` on `<html>`, and `globals.css` points `--font-sans` and `--font-mono` at them with system fallbacks. `next/font` supplies the preload and fallback metrics, so the font swap does not shift the layout. There is one font loading path.

| Token         | Value                         | Notes                                                |
| ------------- | ----------------------------- | ---------------------------------------------------- |
| `--text-hero` | `clamp(42px, 6.4vw, 84px)`    | h1. Weight 600, tracking -0.04em, leading 1.02       |
| `--text-h2`   | `clamp(30px, 3.4vw, 44px)`    | Weight 600, tracking -0.03em                         |
| `--text-h3`   | `26px`                        | Card titles. Weight 600, tracking -0.02em            |
| `--text-stat` | `clamp(40px, 4vw, 52px)`      | Weight 600, tracking -0.04em, tabular numerals       |
| `--text-lede` | `clamp(18px, 1.6vw, 21px)`    | Intro paragraphs                                     |
| `--text-body` | `16px`                        | Body text. Line height 1.6                           |
| `--text-label`| `12px`                        | Mono, uppercase, tracking 0.06 to 0.08em             |

The body uses `--font-sans` at `--text-body` with antialiased smoothing. The heading scale tokens are in place for the page sections added in stage 3. The footer heading sets its own size with a `clamp` between 40px and 80px, dropping to a fixed 40px below the breakpoint.

## Layout

| Token         | Value                | Use                              |
| ------------- | -------------------- | -------------------------------- |
| `--container` | `1200px`             | Maximum content width            |
| `--gutter`    | `clamp(16px, 4vw, 48px)` | Side padding                 |
| `--section-y` | `72px`               | Vertical spacing between sections |

The `.container` class centres content at `--container` and pads both sides by `--gutter`. The header and footer each wrap themselves in it, so their content lines up with the page.

### The 900px breakpoint

The site has one layout breakpoint, 900px. Below it (`max-width: 899px`) the header swaps its inline nav for the menu button, and the footer's action buttons become a three-column grid with short labels. It matches the case-study navigation breakpoint in the design spec, so the two pieces change layout at the same width.

Media queries cannot read custom properties, so the value is written as a literal in each CSS Module that needs it, with a comment pointing out why. It is not a token. If it ever changes, search for `899px`.

## Shape

| Token           | Value   | Use                                               |
| --------------- | ------- | ------------------------------------------------- |
| `--radius-pill` | `999px` | Buttons and the skip link                         |
| `--radius-card` | `20px`  | Cards (stage 3)                                   |
| `--radius-stat` | `18px`  | Stat tiles (stage 3)                              |
| `--radius-chip` | `6px`   | Chips (stage 3)                                   |
| `--control-h`   | `52px`  | Height of primary controls. Never below 44px      |

Every interactive element is at least 44 by 44 CSS pixels. The round icon buttons are exactly 44px, the small button is 44px tall, the nav links have a 44px minimum width and height, and the footer credit link is 44px tall. The brand link has a 44px minimum height.

## Motion

| Token        | Value                           | Use                                      |
| ------------ | ------------------------------- | ---------------------------------------- |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Easing for transitions                  |
| `--dur-hover`| `250ms`                         | Hover transitions on colour, border, filter |
| `--dur-rise` | `700ms`                         | Hero entrance, staggered at 0, 80, 160, 240 and 320ms (stage 3) |

Motion is CSS only. Under `prefers-reduced-motion: reduce`, `tokens.css` sets both durations to `0ms`, so hover changes are instant. Smooth scrolling for in-page links is on only under `prefers-reduced-motion: no-preference`.

## Theme

- **OS preference until the visitor chooses.** With nothing stored, the site follows `prefers-color-scheme`, including live changes while the page is open.
- **The stored choice.** Pressing the theme toggle applies the other theme and stores `light` or `dark` under the `theme` key in `localStorage`. From then on the stored value wins and OS changes are ignored. A missing, invalid or blocked store is treated as no choice, and a failed write still applies the theme to the current page.
- **The head script.** `lib/theme-script.ts` is an inline script in `<head>`. It runs before first paint and adds two classes to `<html>`: `js`, always, and `dark` when the stored theme is dark or, with no stored theme, the OS prefers dark. Because it runs before paint, there is no flash of the wrong theme. It is written in ES5, is self-contained, and mirrors `readStoredTheme()` and `systemTheme()` in `lib/theme.ts`. `<html>` carries `suppressHydrationWarning` because the script changes its classes before React hydrates.
- **Without JavaScript.** The head script does not run, so there is no `dark` class and the site renders in the light theme. There is also no `js` class, which drives the next two behaviours: the theme toggle and the menu button are hidden, since neither could work, and on small screens the mobile nav shows as a plain, always-open list of links. Visitors without JavaScript can still reach every section. If the head script has run but the page's JavaScript then fails to load, the menu button and theme toggle show but stay inert. This is an accepted trade-off: hiding them until hydration would shift the mobile layout.

`lib/theme.ts` holds the logic (read, apply, choose, follow the system). `ThemeToggle` and `MobileMenu` are the only client components.

## Shell

`app/layout.tsx` loads the tokens and global styles, sets the font variables on `<html>`, adds the head script, and renders the skip link, header, `<main id="main">` and footer. The header, footer and pages are server components. Only the two client components hydrate.

### Header

A flex row inside `.container`, with a hairline bottom border. From left to right: the brand, the primary nav, and the actions.

- **Brand.** A 32px rounded square in `--ink` with the initials in mono, then the name. It links to the home page.
- **Primary nav (900px and above).** Five anchor links to home page sections, in `--muted`, turning `--ink` on hover. They are plain `<a>` elements with `withBasePath`, not `next/link`, so the browser's own fragment navigation moves the keyboard focus starting point to the section: the next Tab continues from there. The brand link uses `next/link`.
- **Actions.** The theme toggle and a small secondary Résumé download button.
- **Below 900px.** The nav and the Résumé button are hidden, the brand shrinks slightly and the menu button appears (with JavaScript). The toggle stays.

### Theme toggle

A 44px round outline button. It shows a moon in light theme and a sun in dark theme, chosen by CSS from the class on `<html>`, so the icon is right before hydration. Its accessible name says which theme it switches to. Hover strengthens the border to `--ink`. It is hidden until the `js` class is present.

### Mobile menu

A 44px round outline button with a menu icon, and a vertical nav list beneath the header row. The button has `aria-expanded` and `aria-controls`. States:

- **Closed** (with JavaScript): the list is hidden.
- **Open**: the list shows as a full-width column, each link in 20px medium weight with a divider between links.
- **Escape** closes the menu and returns focus to the button.
- **Choosing a link** closes the menu. The links are plain anchors, like the desktop nav, so keyboard focus continues from the chosen section.
- **Without JavaScript**: no button, and the list is always shown (below 900px).

### Footer

A top-bordered block with the contact anchor (`id="contact"`), the closing heading, a lede in `--muted`, three buttons, and a bottom row with the copyright and a credit link to the repository in mono.

- **Buttons.** Résumé (PDF download), LinkedIn and GitHub, all secondary `LinkButton`s. The Résumé and GitHub labels are long on wide screens and short below 900px.
- **Below 900px.** Padding shrinks, the heading is 40px, and the buttons sit in an equal three-column grid with a 48px minimum height.
- **Credit link.** Muted, accent on hover, 44px tall.

### Buttons

`components/Button.tsx` exports `Button` (a `<button>`, type `button` by default) and `LinkButton` (an `<a>`). Both take `variant`, `size` and an optional `icon`. `LinkButton` also takes `download` and passes its `href` through `withBasePath`.

| Option    | Values                          | Effect                                                         |
| --------- | ------------------------------- | -------------------------------------------------------------- |
| `variant` | `primary`                       | Accent background, `--on-accent` text. Hover brightens it      |
| `variant` | `secondary` (default)           | Transparent with a `--line` border. Hover strengthens the border to `--ink` |
| `size`    | `md` (default)                  | 52px minimum height. Primary is slightly larger: 16px text, 24px side padding |
| `size`    | `sm`                            | 44px minimum height, 18px side padding                         |

Both are pill shaped with 15px medium text. Hover transitions use `--dur-hover`. The icon, when present, sits before the label.

## Focus and the skip link

- Focus is shown by one global rule: `:focus-visible` gets a 2px `--accent` outline with a 3px offset. The accent keeps at least 6:1 contrast against the page in both themes.
- The skip link is the first focusable element. It is off-screen until focused, then appears at the top left as a surface-coloured pill with a border, at least 44px tall. It jumps to `<main id="main">`. `main` has `tabindex="-1"` so it can take focus from the skip link, and its own outline is suppressed.
- The `[hidden]` attribute always wins over component display rules.

## Links and the base path

The site is served from a sub-path on GitHub Pages, so a bare root-relative URL would break there. Every root-relative URL to a page or a file in `public/` goes through `next/link`, which adds the base path, or through `withBasePath` in `lib/base-path.ts`, which prefixes the base path from `NEXT_PUBLIC_BASE_PATH` and leaves absolute URLs, protocol-relative URLs, fragments and `mailto:` untouched. `LinkButton` uses `withBasePath`. Never write a bare `"/..."` string into an `href` or `src`.

This is enforced by the link checker (`pnpm check:links`), which reads the built pages and fails on any root-relative link that does not resolve. `pnpm test:base-path` builds with the Pages base path and runs the same check, so links are verified both with and without the prefix.

## Not yet built

- Page sections, cards, stat tiles, chips and the hero entrance: documented when they are built in stage 3.
- The email split button: documented when it is built in stage 3.
- Case-study page components: documented when they are built in stage 4.
