# Analytics on First Interaction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Google tag loads only when the visitor first interacts with the page, never on its own, so it stays out of the load that Lighthouse measures.

**Architecture:** The inline ES5 loader in `lib/analytics-script.ts` loses its idle path (the `load` listener, `requestIdleCallback` and the 2-second `setTimeout` fallback). It keeps the host check first, the `dataLayer`/`gtag('js')` setup with no `config` command, and the delegated `data-analytics` click listener. It listens for the first `pointerdown`, `keydown`, `touchstart`, `wheel` or `scroll`, loads the tag once, and removes all five listeners.

**Tech Stack:** inline ES5 head script, Vitest + jsdom, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-site-design.md` (the analytics line under SEO and analytics). Background: the stage 5 plan's analytics constraints and Task 10, step 3.

## Why

The live launch check failed. With the tag loading on idle, live mobile Lighthouse scored 0.90–0.96 on the home page and 0.93–0.95 on the case study, with total blocking time of 260–400 ms. Two `gtag/js` long tasks of 120–180 ms each run a second or two after load. With the tag blocked, both pages score 0.96–0.99. Brian's ruling: no bar is lowered. The tag loads on the first interaction only. A longer delay is not an option, because it would pass only by outlasting Lighthouse's observation window.

## Global Constraints

- Branch `analytics-first-interaction`, cut from `main` at the stage 5 merge. One PR. This plan is the first commit on the branch.
- Triggers are exactly `pointerdown`, `keydown`, `touchstart`, `wheel` and `scroll`. Each listener is on `document`, with `{ capture: true, passive: true }`. All five are removed once the tag loads. Nothing else loads the tag: no `load` listener, no `requestIdleCallback`, no timer.
- Unchanged: the host check runs first, and on an unlisted host the script does nothing at all (no `dataLayer`, no listeners). The `gtag/js?id=` script is inserted once, `async`. `gtag('js', new Date())` is the first data-layer entry. There is no `gtag('config', …)`. The capture-phase `click` listener stays for the life of the page, so a click queued before `gtag/js` arrives stays in `dataLayer` and is sent when it does.
- The loader stays ES5 and self-contained (the existing `is ES5` test).
- **Copy gate.** The README's analytics sentence is public copy. It is replaced only with the wording Brian approved in the session, taken word for word from the private review file. Other sentences in that paragraph are unchanged.
- Tests never send a hit. The e2e test that runs on a site host intercepts every request: pages are served from the local export, and Google's script is replaced with an empty one.
- Never loosen a gate: Lighthouse 0.95 in every category, the JavaScript cap of `154000` bytes, axe, touch-target counts.
- Redaction as in the stage 5 plan: no local machine or paths, no registrar, DNS or email-hosting details, no repository security settings.
- Run every command with Node 22 active. Locally, browser tests run with `pnpm test:e2e:chrome`. CI runs Chromium, Firefox and WebKit.
- Conventional Commits, agent co-author lines, real timestamps, no history rewriting. Every commit builds on its own.

## Decisions for Brian (made in this plan)

1. **One task.** Loader, unit tests, e2e and docs change together; a reviewer would not approve one without the others.
2. **A new e2e test proves the behaviour on a site host.** Today's only analytics e2e test runs on `localhost`, where the host check stops the script before any trigger matters, so it cannot show "never on its own". The new test routes `https://bbyrne.com/**` to the local export with Playwright, and answers `googletagmanager.com` requests with an empty script it counts. It works the same in all three browsers.
3. **The absence check waits a fixed 3 seconds after `load`.** Proving that something does not happen needs a window. Three seconds is longer than the old 2-second fallback and the 1–2 seconds after load at which the idle path fired live. The unit tests cover "however long" with fake timers.
4. **The `localhost` e2e test loses its idle helper.** The host check returns before any listener is added, so there is nothing to wait for.
5. **A scroll the browser makes on its own counts as an interaction.** Opening a URL with a `#section` fragment, or a reload that restores the scroll position, fires `scroll` and loads the tag. Lighthouse loads plain URLs, so this does not affect the gate. Telling a user scroll from a browser scroll would need heuristics the ES5 loader should not carry.
6. **Visitors who never interact are not counted.** A visitor who opens the page and leaves without scrolling, tapping or pressing a key sends no page view. That is the price of keeping the tag out of the load.

## Review Focus

1. **A visitor who clicks a hiring action first.** `pointerdown` loads the tag, then `click` queues the event, before `gtag/js` has arrived. Both stay in `dataLayer`, the `js` entry first, and the tag loads once. Pinned in Step 1.
2. **A visitor who only scrolls, by wheel, touch or keyboard.** Each trigger alone must load the tag. Pinned per trigger in Step 1.
3. **Repeated interaction.** Many triggers of every type still give exactly one script tag, and the listeners are gone afterwards. Pinned in Step 1.
4. **A page left open and untouched.** No timer, idle callback or `load` event loads the tag. Pinned with fake timers in Step 1 and on a site host in Step 5.
5. **Anywhere but the site's hosts.** No `dataLayer`, no listeners, no tag, whatever the visitor does. Pinned in Step 1 and by the existing `localhost` e2e test.

---

### Task 1: Load the Google tag on first interaction only

**Files:**
- Modify: `lib/analytics-script.ts`
- Test: `tests/unit/analytics-script.test.ts`
- Test: `tests/e2e/analytics.spec.ts`
- Modify: `docs/design.md` (the analytics loader bullet), `docs/superpowers/specs/2026-11-29-portfolio-site-design.md` (the GA script line under SEO and analytics), `README.md` (the analytics sentence)

**Interfaces:**
- Consumes: `analyticsScript({ measurementId, hosts }): string` and `GTAG_SRC`, unchanged.
- Produces: the same exports. `components/Analytics.tsx` is unchanged.

- [ ] **Step 1: Rewrite the unit tests** in `tests/unit/analytics-script.test.ts`.
  - `setup()` uses fake timers (`vi.useFakeTimers()` before the eval), installs `requestIdleCallback = vi.fn()` on the window, and wraps `document` and `window` `addEventListener`/`removeEventListener` before the eval to record `{ target, type, options }` for each call. Keep `HTML`, `SETTINGS`, `layer()`, `tags()` and `fire()`. Drop the `idle` option and `runIdle`.
  - Remove `loads the tag once when idle after load` and `falls back to a timeout without requestIdleCallback`.
  - `does nothing on an unlisted host`: fire all five triggers, `click` and window `load`, advance timers by 10 minutes. `dataLayer` is undefined, no tag, and no listener was added to `document` or `window`.
  - Keep `starts the data layer without a config command or a tag`.
  - `never loads the tag on its own`: fire window `load`, advance timers by 10 minutes. No tag, and the `requestIdleCallback` spy was never called.
  - `it.each(['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'])('loads the tag on the first %s')`: after firing that one event, exactly one tag, `async`, `src` `GTAG_SRC + 'G-TEST000000'`.
  - `loads one tag however many triggers fire`: fire all five, twice each. Exactly one tag.
  - `listens passively and stops listening once loaded`: before any trigger, each of the five types was added on `document` with `capture: true` and `passive: true`, and nothing was added for `load`. After a `scroll`, each of the five was removed from `document` with `capture: true`.
  - `still reports clicks after the tag loads`: fire `scroll`, then `click` on `#inner`. The layer holds `['event', 'resume_download', { placement: 'hero' }]`.
  - `keeps a click queued before the tag arrives`: click `#inner` with no trigger, then fire `pointerdown`. The layer's first entry is `js`, the event follows it, and there is exactly one tag.
  - Keep `sends an event for a click inside a tracked element`, `turns hyphenated parameters into snake case`, `ignores clicks outside tracked elements`, `is ES5` and `serialises hostile settings safely`.

- [ ] **Step 2: Run the unit tests and see them fail**

Run: `pnpm vitest run --project unit tests/unit/analytics-script.test.ts`
Expected: FAIL on `never loads the tag on its own`, the `wheel` and `scroll` cases, and the listener test. The host, setup and click tests pass.

- [ ] **Step 3: Change the loader.** In `lib/analytics-script.ts`, the trigger list becomes the five types. Remove the `idle()` function, the `load` listener and its removal, and the `readyState` branch. `load()` still sets a guard, removes the five listeners and appends the one script. Update the comment above `analyticsScript` to say the tag loads on the first interaction.

- [ ] **Step 4: Run the unit tests and see them pass**

Run: `pnpm vitest run --project unit tests/unit/analytics-script.test.ts`
Expected: PASS, every test.

- [ ] **Step 5: Update the e2e tests** in `tests/e2e/analytics.spec.ts`.
  - Delete the `idle` helper and its call. `no analytics request leaves a local build` is otherwise unchanged.
  - Add `on a site host the tag waits for the first interaction`. Route `https://bbyrne.com/**` to the same path on the local server (`route.fetch({ url })`, then `route.fulfill({ response })`). Route `**googletagmanager.com/**` to record the URL and fulfill an empty `application/javascript` body. Route `**google-analytics.com/**` to record the URL and abort. For each of `PAGES`:
    - `goto('https://bbyrne.com' + path)` and wait for `load`, then `page.waitForTimeout(3000)` with a comment giving Decision 3's reason.
    - No tag request, no `script[src*="googletagmanager.com"]`, and `dataLayer[0][0]` is `'js'`.
    - `page.mouse.wheel(0, 200)`. Poll until one tag request; one script element.
    - `page.keyboard.press('Shift')` and another wheel. Still one request and one script.
  - At the end, no `google-analytics.com` request was recorded.

- [ ] **Step 6: Build and run the e2e tests**

Run: `pnpm build && pnpm test:e2e:chrome tests/e2e/analytics.spec.ts`
Expected: both tests pass. Then, to see the new test can fail, restore the idle path in a scratch copy of the loader (not committed), rebuild, and confirm the absence assertion fails. Rebuild from the real loader afterwards.

- [ ] **Step 7: Update the docs.**
  - `docs/design.md`: in the loader bullet, "loads the tag after the first interaction or once the page is idle" becomes "loads the tag on the first pointer press, key press, touch, wheel or scroll, and never on its own".
  - The spec: "and only after the page is idle or the visitor first interacts" becomes "and only on the visitor's first interaction".
  - `README.md`: replace the sentence "It loads after the page is idle or after the first interaction, so it stays out of the first load." with Brian's approved sentence, word for word. Change nothing else.

- [ ] **Step 8: Run every gate**

Run: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build && pnpm test:build && pnpm budget && pnpm check:links && pnpm test:e2e:chrome && pnpm test:base-path`
Expected: all pass; the budget is unchanged (the loader is inline).

- [ ] **Step 9: Commit**

```bash
git add lib/analytics-script.ts tests/unit/analytics-script.test.ts tests/e2e/analytics.spec.ts docs/design.md docs/superpowers/specs/2026-11-29-portfolio-site-design.md README.md
git commit -m "feat: load Google Analytics on the first interaction only"
```
