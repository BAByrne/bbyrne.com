# Design system

This describes what is built through stage 4: the tokens, the layout shell, the theme, the shared components, the home page and the case study. The source of truth is the code. Where a value is listed here, it comes from `styles/tokens.css`, `styles/globals.css` or a component's CSS Module.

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
| `--dur-rise` | `700ms`                         | Entrance of the hero and the case-study intro, staggered by `--rise-delay` |

The `rise` entrance animation lives in `styles/motion.module.css`, shared by the hero and the case-study intro. A component applies the `rise` class and sets its own stagger with a `--rise-delay` custom property on its class, so no stylesheet order decides a delay.

Motion is CSS only. Under `prefers-reduced-motion: reduce`, `tokens.css` sets both durations to `0ms`, so hover changes are instant. Smooth scrolling for in-page links is on only under `prefers-reduced-motion: no-preference`.

## Theme

- **OS preference until the visitor chooses.** With nothing stored, the site follows `prefers-color-scheme`, including live changes while the page is open.
- **The stored choice.** Pressing the theme toggle applies the other theme and stores `light` or `dark` under the `theme` key in `localStorage`. From then on the stored value wins and OS changes are ignored. A missing, invalid or blocked store is treated as no choice, and a failed write still applies the theme to the current page.
- **The head script.** `lib/theme-script.ts` is an inline script in `<head>`. It runs before first paint and adds two classes to `<html>`: `js`, always, and `dark` when the stored theme is dark or, with no stored theme, the OS prefers dark. Because it runs before paint, there is no flash of the wrong theme. It is written in ES5, is self-contained, and mirrors `readStoredTheme()` and `systemTheme()` in `lib/theme.ts`. `<html>` carries `suppressHydrationWarning` because the script changes its classes before React hydrates.
- **Without JavaScript.** The head script does not run, so there is no `dark` class and the site renders in the light theme. There is also no `js` class, which drives the next two behaviours: the theme toggle and the menu button are hidden, since neither could work, and on small screens the mobile nav shows as a plain, always-open list of links. Visitors without JavaScript can still reach every section. If the head script has run but the page's JavaScript then fails to load, the menu button and theme toggle show but stay inert. This is an accepted trade-off: hiding them until hydration would shift the mobile layout.
- **The analytics loader.** `lib/analytics-script.ts` is a second inline script in `<head>`, rendered by `components/Analytics.tsx` only in production builds with a measurement ID set. It returns at once unless the page is served from one of the site's own hosts, so local builds and tests never load Google Analytics. Otherwise it queues the Google tag command, loads the tag on the first pointer press, key press, touch, wheel or scroll, and never on its own, and reports clicks on elements marked with `data-analytics` attributes. It is ES5 and adds no client JavaScript bundle.

`lib/theme.ts` holds the logic (read, apply, choose, follow the system). `ThemeToggle`, `MobileMenu`, `EmailButton` and `CaseStudyNav` are the only client components.

## Shell

`app/layout.tsx` loads the tokens and global styles, sets the font variables on `<html>`, adds the head scripts, and renders the skip link, header, `<main id="main">` and footer. The header, footer and pages are server components. Only the four client components hydrate.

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
| 900px and above | `clamp(36px, 3.4vw, 44px)`    | 0.45em    |
| Below 900px     | `clamp(22px, 7vw, 28px)`      | 0.5em     |

Below 900px the cards get 16px padding and a 14px radius, and the label loses its chip background.

### About

A two-part flex layout that wraps: a portrait figure and the text. The portrait is 380px wide with a 24px radius, a 4:5 crop and a mono caption row beneath it. The text column holds the heading, the paragraphs (the second onward in `--muted`) and a top-bordered facts list in auto-fit columns.

Below 900px the layout becomes a grid. An 88px square headshot with an 18px radius sits beside the heading, the paragraphs run full width beneath, and the caption row and facts list are hidden.

### Skills

An h2 and an auto-fit grid of groups with a 320px minimum. Each group has a mono, uppercase h3 and a list of skills, with an optional muted detail after a dash. Below 900px each list becomes a single run of text with middle-dot separators. The separator is added in CSS with an empty alternative text, so screen readers do not read it out.

### Email button

`EmailButton` is the footer's contact control and, with `ThemeToggle`, `MobileMenu` and `CaseStudyNav`, one of the four client components. It is a pill split into two halves on an accent background.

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

- **Entrance.** Hero blocks fade in and rise 14px over `--dur-rise`, using the shared `rise` class. Each sets `--rise-delay` to stagger by 0, 80, 160, 240 and 320ms: pill, title, lede, buttons, strip.
- **Arrow nudge.** The arrow in a link moves 2px up and right when the link is hovered. The left arrow (the back links) moves 3px left instead (`Arrow`, over `--dur-hover`).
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

## The case study

A case study is one MDX file in `content/work/`, rendered at `/work/<slug>/` by `app/work/[slug]/page.tsx`. The route is statically generated from the files present (`generateStaticParams`), and an unknown slug is a 404. A work card links to its case study through the optional `caseStudy` field in `content/projects.ts`. Only the featured card has one today. Its link is a `next/link`, accent coloured and semibold, with the long label wide and a short label below 900px, both from `content/site.ts`.

MDX is set up in `next.config.ts` with `@next/mdx`. The remark plugins `remark-frontmatter` and `remark-mdx-frontmatter` turn the frontmatter into an exported `frontmatter` object, and `rehype-slug` gives every heading an id. Under Turbopack the plugins are passed by package name. `pageExtensions` excludes `mdx`, so MDX files are content and never routes. MDX adds no client JavaScript.

### Page structure

The page is the site's own header and footer around an `<article>` inside `.container`, labelled by its h1. In order:

1. **Intro** (`CaseStudyIntro`), `id="top"`.
2. **Figure**, the screenshot panel.
3. **Summary** cards.
4. **Layout**: the nav beside the prose.
5. **Back card**, in its own `.container` after the article.

All shared strings (the back link, the nav heading, the summary labels, the title suffix for `<title>`) live in `site.caseStudy`. All case-study copy comes from the MDX file.

### Intro and meta row

A top section with 40px of padding and a `scroll-margin-top` of 32px, so "Back to top" lands clear of the edge. It holds:

- **Back link.** A muted arrow and "All selected work", a plain anchor through `withBasePath` to `/#work`, 44px tall.
- **Kicker.** Mono, 13px, uppercase, muted.
- **h1.** `id="case-study-title"`, `clamp(42px, 6vw, 80px)`, weight 600, tracking -0.04em, leading 1.02.
- **Lede.** Muted, `clamp(19px, 1.8vw, 23px)`, up to 760px wide.
- **Meta row.** A definition list between two hairlines, in auto-fit columns with a 190px minimum and a 24px gap. Each item has a mono uppercase label over a 16px medium value with a 1.45 line height. An item with an `href` renders its value as a link, 44px tall, in the global link colour (`--ink`, `--accent` on hover).

The kicker, h1, lede and meta row use the shared `rise` entrance, staggered at 0, 80, 160 and 240ms. The back link does not animate.

### Figure

`components/mdx/Figure.tsx` renders a `<figure>`: a full-width panel on `--chip` (20px radius, padding `clamp(12px, 2vw, 24px)`) holding the screenshot, then a muted 14px caption. The screenshot is centred in the panel and capped at 800 CSS px, which makes the 1600px file a true 2x. It has a 12px radius and a soft shadow. A wider cap would upscale the file, which the image guards forbid. The `sizes` value is `(max-width: 899px) 100vw, 800px`. The image is chosen by name from `content/images.ts` (`figure.image` in the frontmatter), so a case study can only use an image that has been through the image script. The figure has 56px below it.

### Summary cards

`CaseStudySummary` is a `<section>` labelled "Summary", with three cards: Problem, What I built and Outcome. The grid is auto-fit with a 280px minimum and a 16px gap, so it is three across on wide screens and stacks when narrow. A card is a `--surface` panel with a `--line` border, a 16px radius and 24px padding: a mono uppercase muted label (an h2, 0.08em tracking) over 17px text. The section has 80px below it.

### The nav and the prose

The layout is a flex row with a 48px row gap and an 80px column gap. The nav column takes `flex: 1 1 200px` and the prose `flex: 999 1 560px` (with `min-width: 0`). From 900px the row never wraps, so the sticky nav is always beside the prose. Below 900px (`@media (max-width: 899px)`) it wraps and the nav sits above the prose.

**Prose styles** (`page.module.css`). The prose column is at most 720px, at 18px with a 1.7 line height. Its h2s are 30px, weight 600, tracking -0.025em, with 72px above (none for the first), 16px below and a 32px `scroll-margin-top`. Paragraphs have no margin, with 16px between paragraphs. A `div` component (the Note) directly after a paragraph gets 16px above it, and a paragraph after a list or `div` gets 24px above it. Other component blocks keep their own spacing. Links are `--accent` with a 4px underline offset. The components keep their own spacing, so only direct children of the prose column are styled here.

**Sections.** The nav has one item per `##` heading in the MDX file. Heading ids are the `rehype-slug` slugs, so "My role" is `my-role`. `lib/case-studies.ts` reads the `##` headings from the source with the same slugger (`github-slugger`), skipping the frontmatter and fenced code, so the nav's ids always match the rendered ids. Renaming a heading changes its id, and so its shared URLs.

**`CaseStudyNav`** is the fourth client component, because the highlight follows scroll. It takes the items and its two strings as props.

- **Layout.** A `<nav>` labelled by an h2 ("On this page", mono, uppercase, 12px, muted), then an ordered list of links, then a "Back to top" link with an up arrow. Each link is 44px tall with a 2px left border in `--line`. The current link turns `--ink`, goes medium weight and takes an `--accent` border, and is marked `aria-current="location"`.
- **Sticky.** At 900px and above the nav sticks 32px from the top of the viewport. Below 900px it is static and sits above the prose.
- **Scroll-spy.** `lib/active-section.ts` holds the rule as a pure function. A section counts as reached once its heading is within 140px of the top of the viewport (`ACTIVE_THRESHOLD`), and the last reached heading is current. Before any is reached, the first is current. At the bottom of the page (within 4px of the end) the last section wins, since a short final section may never reach the threshold. The listener is passive and the work runs in `requestAnimationFrame`, once per frame.
- **Click lock.** Clicking a link highlights it at once and holds the highlight for 1200ms, so the highlight does not flicker through the sections the page scrolls past. Scroll events during the lock extend it to 150ms after the latest one, so a long scroll settles before the spy takes over again. A single trailing timer recomputes once when the lock ends, so a scroll that landed inside the lock still updates the highlight. A click also cancels any pending frame. "Back to top" takes the same lock: it highlights the first item at once and holds it through the scroll up.
- **Without JavaScript.** The links are plain `#id` anchors, so jumping and "Back to top" still work. Nothing is highlighted, and the nav stays a normal list.
- **Reduced motion.** The link's colour and border transition is off. Smooth scrolling is already off under `prefers-reduced-motion: reduce`, so jumps are instant.

### MDX components

`mdx-components.tsx` registers nine names for the MDX files: `Steps`, `Step`, `Decision`, `Timeline`, `Milestone`, `Stats`, `Stat`, `Note` and `Figure`. They are server components with no copy of their own, and they take their text as props and children.

| Component              | Props                    | Renders                                                                                   |
| ---------------------- | ------------------------ | ----------------------------------------------------------------------------------------- |
| `Steps` and `Step`     | `title` on each step     | An ordered list between hairlines. Each step has a two-digit mono accent number, an h3 title and a muted body |
| `Decision`             | `title`                  | A `--surface` panel with a border and a 16px radius: an h3 title over a muted body        |
| `Timeline` and `Milestone` | `when` on each milestone | An ordered list on a 2px left rule. Each milestone has a mono accent date over its text |
| `Stats` and `Stat`     | `value` on each stat     | An auto-fit grid (200px minimum) of bordered cards, each a 36px value that never wraps over a muted caption |
| `Note`                 | none                     | A small `--chip` panel with a 12px radius. A `<div>`, not a blockquote, so it is not announced as a quotation |
| `Figure`               | `image`, `caption`       | As in "Figure" above. The page renders it from the frontmatter, and it is available in the prose too |

The step numbers are CSS counters with an empty alternative text, so screen readers do not read them out.

### Back card

`BackCard` closes the page. It is a `<nav>` labelled "More" holding one large link, a `--surface` panel with a border, an 18px radius and 28px padding. It has a mono kicker ("Back"), a 22px semibold label ("All selected work") and an accent left arrow. It links to `/#work` through `withBasePath`, and its strings come from `site.caseStudy`. It has 96px above and below it. Every case study gets it from the route, so no MDX file repeats it.

### Adding a case study

Add one file, `content/work/<slug>.mdx`, and, to link it from home, set `caseStudy: '<slug>'` on a project in `content/projects.ts`. No code changes. The file starts with frontmatter that is checked at build time by `parseFrontmatter`, and a missing or wrong field fails the build with its path.

| Field            | Type                    | Notes                                                             |
| ---------------- | ----------------------- | ----------------------------------------------------------------- |
| `title`          | string                  | The h1, and the page title with the suffix from `site.caseStudy`  |
| `kicker`         | string                  | The line above the h1                                             |
| `lede`           | string                  | The paragraph under the h1, and the meta description              |
| `meta`           | list, at least one      | Each item has `label`, `value` and an optional `href` (https only) |
| `figure.image`   | a key of `content/images.ts` | The screenshot                                              |
| `figure.caption` | string                  | The caption under it                                              |
| `summary`        | `problem`, `built`, `outcome` | The three summary cards                                    |

The body is Markdown with the components above. Each `##` heading starts a section and becomes a nav item, so use `##` for sections only and `###` or the components for anything below one. Headings inside fenced code are ignored.

## Open Graph cards and icons

Link previews and the Apple touch icon are PNG files written by `scripts/og.ts` into `public/`: `og/home.png`, `og/<slug>.png` for each case study, and `apple-icon.png`. `dev` and `build` run it (`pnpm og`), and the output is git-ignored. A script renders them because Next's `opengraph-image` and `apple-icon` file conventions export files with no extension, which link-preview crawlers can reject and which lose the Pages base path. The script uses `ImageResponse` from `next/og` with four font files: Geist Regular and SemiBold, and Geist Mono Regular and Medium (Mono Medium sets the BB mark). The script strips the fonts' pair kerning in memory before rendering, because the renderer spaced words unevenly with it on. Pages pass the card to `pageMetadata` as `image`, and the layout sets `icons.apple`.

Satori cannot read CSS variables, so the script copies the light theme's `--bg`, `--ink`, `--muted`, `--accent` and `--line`, each with a comment naming its token. Both cards are 1200 by 630 with 72px padding on `--bg`.

- **Home card.** The BB mark and name at the top. The hero title in 76px semibold, then the muted line below it. At the bottom, the availability status in a bordered mono pill with an accent dot, and the domain in mono. Text comes from `site.name`, `site.mark`, `site.hero` and `site.og`.
- **Case-study card.** The kicker in mono and accent, the title in 76px semibold (clamped to 2 lines), and the lede in 34px muted ink (clamped to 3 lines), all from the frontmatter. The mark, name and domain sit at the bottom.
- **Touch icon.** The header's BB mark filling a 180px square in `--ink`, with no rounded corners because iOS rounds them.

The alt text is `site.og.homeAlt` and `site.og.caseStudyAlt(title)`.

## Not yet built

Nothing is outstanding. Later stages are listed in the spec.
