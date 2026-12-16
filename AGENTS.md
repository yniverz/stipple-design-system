# AGENTS.md — applying Stipple to a project

This repository is a **design system**, not an app. When a project says it uses Stipple, follow these steps.

## Before writing UI
1. Read `DESIGN.md` §1 (principles), §5 (surfaces), §7 (background interaction rules) and §15 (do/don't). They're short and they're binding.
2. Open the example closest to what you're building and copy from it:
   - single card (sign-in, error, notice) → `examples/sign-in.html`
   - app with top bar, panels, gallery, table, dialog, toasts, chat → `examples/app-shell.html`

## Adopting it in a new project
1. **Vendor the two core files** into the project's static assets, unchanged: `src/stipple.css` and `src/stipple-bg.js`. Record the Stipple version you copied (top comment of each file) in the project.
2. Page skeleton:
   ```html
   <meta name="color-scheme" content="dark light">
   <link rel="stylesheet" href="/static/stipple.css">
   <script src="/static/stipple-bg.js" defer></script>
   …
   <body>
     <canvas id="stipple-bg" aria-hidden="true"></canvas>
     <div class="app" data-bg> … </div>
   </body>
   ```
3. Put product-specific CSS in a **separate file** that adds classes. Don't edit `stipple.css`. If the system itself is missing something, change it here in this repository instead (see below).
4. Mark every element that should behave as bare background (app root, view containers, grids, empty-state text) with `data-bg`. Surfaces never get it.

## Rules you must not break
- No decorative images, no brand colour, no hero headings. Headings ≤ 18 px (20 px only on single-card pages).
- Colours only via the CSS custom properties in `stipple.css`. Both themes must work. Never add a manual theme toggle.
- Surfaces float with 16 px gaps (12 px under 860 px). No horizontal scrolling. Hide empty grids.
- Background: don't change the tuning values, the frame caps, or the `data-bg` rule. Don't start other `requestAnimationFrame` loops that run while idle.
- Text from users or models: `textContent` only, never `innerHTML`. No inline scripts or `style=""` attributes (strict CSP must work).
- Every wait shows live progress or a timer. Progress bars only grow. Uploads appear immediately as dimmed previews.
- Forms and actions that write are sent once: a second click or Enter is dropped, the used button shows `aria-busy` (`DESIGN.md` §11, "Send once").
- `--faint` text is below WCAG AA. Never use it for anything the user must read to act (see `DESIGN.md` §13).

## Verifying your work
Run through `DESIGN.md` §16. At minimum:
- check the page in dark **and** light (`prefers-color-scheme` emulation), at 1440 px and 390 px wide
- press and drag on the background vs. inside a panel: only the background reacts, and no text gets selected
- `Stipple.bench()` in the console at about 1600×1000: compare with the reference in `DESIGN.md` §8 on similar hardware (≈ 0.85 ms with a GPU; software rendering is ~3× slower)
- reduced-motion emulation: nothing moves

## Changing Stipple itself
- Change `src/` **and** the matching `tokens/*.tokens.json` **and** `DESIGN.md` in the same commit. The code is the source of truth for values, and the spec for intent.
- Bump the version in both `src` file headers and the top of `DESIGN.md`, and add an entry to `CHANGELOG.md` (semver: a token or behaviour change that alters existing products is a minor version; a breaking class or API rename is a major one).
- Lessons learned in a product (like the performance rules from flowbench) belong in `DESIGN.md` with the reason, not just the rule.
