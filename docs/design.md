# Design system

This describes what is built through stage 3: the tokens, the layout shell, the theme, the shared components and the home page. The source of truth is the code. Where a value is listed here, it comes from `styles/tokens.css`, `styles/globals.css` or a component's CSS Module.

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

The body uses `--font-sans` at `--text-body` with antialiased smoothing. The home page sections use the heading scale. The footer heading sets its own size with a `clamp` between 40px and 80px, dropping to a fixed 40px below the breakpoint.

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

## The home page

`app/page.tsx` renders five server components in order: `Hero`, `Work`, `Impact`, `About` and `Skills`. Each is a `<section>` named by its heading through `aria-labelledby`, and each carries the id its nav link points to. All copy comes from `content/site.ts`, `content/projects.ts`, `content/stats.ts` and `content/skills.ts`.

Sections are spaced by `--section-y` (72px) above and below. The hero has its own padding: `clamp(64px, 10vw, 120px)` above and 72px below. Below 900px, the hero uses 48px above and 40px below, and About and Skills use 40px above and below. Skills also has a hairline top border.

### Hero

A status pill, the h1 with a muted second half, the lede, a button row and a three-item strip.

- **Pill.** A mono pill with an accent dot and the status. On wide screens the detail text is appended to the pill. Below 900px it moves under the lede as a small mono line.
- **Buttons, wide.** A row that wraps, each 52px tall: a primary Résumé download, then LinkedIn and GitHub with an up-right arrow, then the email address as a secondary pill button.
- **Buttons, below 900px.** A three-column grid. Résumé takes the full first row, and LinkedIn, GitHub and Email sit beneath it with short labels and no arrows, 48px tall.
- **Strip.** A top-bordered definition list. On wide screens the entries sit in auto-fit columns with the label above the value. Below 900px they become rows with the label left and the value right-aligned.

### Work

A heading with a mono kicker, then a grid of cards with a 20px gap. Columns are auto-fit with a 500px minimum, so two cards share a row where there is room. The cards come from `content/projects.ts`, and each declares one of three layouts.

| Layout     | Grid                         | Content                                                                 |
| ---------- | ---------------------------- | ----------------------------------------------------------------------- |
| `featured` | Full width, text then figure | Text column plus a framed screenshot on the right. Stacks below 900px   |
| `half`     | One grid column              | Problem, built and outcome as rows: a 96px label column beside the text. Rows stack below 900px |
| `wide`     | Full width                   | The same three rows laid out side by side in auto-fit columns           |

Every card has a mono meta line (number, organisation, optional badge chip), an h3 title, the three rows, optional tags and optional links. Tags are mono chips on `--chip`. They are hidden below 900px, as in the mobile design. Below 900px the cards also drop to 20px padding and an 18px radius, and the label and text rows stack.

A card may carry an optional `context` (a text line and a source link), rendered only when a project has one; none do today. The featured card also has a figure with the cleared Cite Check Report screenshot. The card is a grid of `repeat(auto-fit, minmax(min(100%, 420px), 1fr))` with a 40px gap, and the text column comes first in the source. The figure is a framed panel: 14px padding, a 16px radius and a `--chip` background, clipping its content. The image fills the panel (10px radius, soft shadow). The card's link to the Business Insider article is in its link row, not on the image. Below 900px the figure sits under the text with 8px padding and a 12px radius.

### Impact

A mono, uppercase heading, then a list of stat cards: a pill label, a large value with an optional smaller unit, and a caption under a hairline. The grid is auto-fit with a 250px minimum, so it is four across from about 1140px wide, three plus one between 900px and that width, and two by two below 900px.

The value uses a module-level size, smaller than `--text-stat`, so that the widest value stays on one line in the four-up row. Values never wrap (`white-space: nowrap`), and tabular numerals keep the figures aligned.

| Where           | Value size                    | Unit size |
| --------------- | ----------------------------- | --------- |
| 900px and above | `clamp(36px, 3.4vw, 46px)`    | 0.45em    |
| Below 900px     | `clamp(22px, 7vw, 28px)`      | 0.5em     |

Below 900px the cards get 16px padding and a 14px radius, and the label loses its chip background.

### About

A two-part flex layout that wraps: a portrait figure and the text. The portrait is 380px wide with a 24px radius, a 4:5 crop and a mono caption row beneath it. The text column holds the heading, the paragraphs (the second onward in `--muted`) and a top-bordered facts list in auto-fit columns.

Below 900px the layout becomes a grid. An 88px square headshot with an 18px radius sits beside the heading, the paragraphs run full width beneath, and the caption row and facts list are hidden.

### Skills

An h2 and an auto-fit grid of groups with a 320px minimum. Each group has a mono, uppercase h3 and a list of skills, with an optional muted detail after a dash. Below 900px each list becomes a single run of text with middle-dot separators. The separator is added in CSS with an empty alternative text, so screen readers do not read it out.

### Email button

`EmailButton` is the footer's contact control and, with `ThemeToggle` and `MobileMenu`, one of the three client components. It is a pill split into two halves on an accent background.

| Part      | Behaviour                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------- |
| Link half | A `mailto:` link with a mail icon and the address                                                     |
| Divider   | A thin line between the halves                                                                        |
| Copy half | A button with a copy icon. It writes the address to the clipboard                                     |

States and behaviour:

- **Idle.** Both halves show. Hovering either half lightens it (darkens it in the dark theme).
- **Copied.** After a successful copy the icon becomes a check with the word "Copied" for two seconds, then goes back. A new click restarts the timer, and a slow earlier write cannot overwrite a later click.
- **Failed.** If the clipboard write is rejected, the button stays idle and the failure is announced.
- **Live region.** A visually hidden `role="status"` element with `aria-live="polite"` announces the result. It is emptied before each announcement, so the same text is announced again on a repeat click. The copy button's accessible name and tooltip carry the copy label.
- **Without JavaScript.** The copy half and divider are hidden until the `js` class is present, because the copy half could not work. The link half is then a full pill and still opens the visitor's mail app.
- **Phones.** Below 900px the button spans the footer's whole first grid row, and the link half fills it. The copy half stays. It is the fallback for visitors with no mail app set up, where the mailto link does nothing.
- **Focus.** The focus ring is drawn inside the pill in `--ink`, since the pill clips its outline.

### Motion

CSS only.

- **Entrance.** Hero blocks fade in and rise 14px over `--dur-rise`. They are staggered by 0, 80, 160, 240 and 320ms: pill, title, lede, buttons, strip.
- **Arrow nudge.** The arrow in a link moves 2px up and right when the link is hovered (`Arrow`, over `--dur-hover`).
- **Screenshot zoom.** Hovering the featured card scales its screenshot to 1.015 over 500ms.
- **Reduced motion.** Under `prefers-reduced-motion: reduce` the entrance animation is off, the arrow transition and transform are off, and `--dur-hover` is 0ms. The screenshot zoom is defined only under `no-preference`, so it does not exist for those visitors.

### Images

Sources are in `assets/images/` (the portrait, the square headshot and the Cite Check Report screenshot), and the generated variants in `public/images/` are git-ignored. `content/images.ts` lists each image: its id, source file, source size, the two output widths, the `sizes` value and the alt text.

| Image             | Source      | Widths   | `sizes` | Use                                             |
| ----------------- | ----------- | -------- | ------- | ----------------------------------------------- |
| `portrait`        | 1024x1280   | 380, 760 | 380px   | About portrait on wide screens                  |
| `headshot`        | 480x480     | 88, 176  | 88px    | About headshot below 900px                      |
| `citeCheck`       | 1600x972    | 800, 1600 | `(max-width: 1040px) 100vw, 480px` | Featured work card screenshot |

`scripts/images.ts` runs before `dev` and `build`. For each image and width it writes AVIF and WebP, and skips outputs newer than the source. It has two guards. It fails if a source is not the size the list says. It also fails if any requested width is larger than the source, so an image can never be upscaled. For the portrait and the headshot, each variant is the 1x and 2x of its CSS size. The Cite Check screenshot uses 800 and 1600, and its `sizes` covers the stacked layout (full width up to 1040px) and the side-by-side layout (480px).

`components/Picture.tsx` renders a `<picture>` with AVIF then WebP sources, and an `<img>` fallback that carries the intrinsic width and height, so the browser reserves space and nothing shifts. Every image uses `loading="lazy"` and `decoding="async"`. Pass a `small` image for art direction. Its sources are matched first, under `(max-width: 899px)`. About uses this: the portrait on wide screens and the square headshot below 900px.

Image URLs go through `withBasePath`, like every other root-relative URL.

## Not yet built

- Case-study page components: documented when they are built in stage 4.
