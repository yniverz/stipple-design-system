# Changelog

## 1.3.0 — 2026-12-16

- **Touch and pen: scroll first, hold to stroke** (`DESIGN.md` §7.5). A finger drag on the background now scrolls the page. Only a finger resting on bare background for 300 ms becomes a press that strokes the dots (and then blocks scrolling until it lifts). Until 1.2 every touch on the background was a press and the canvas had `touch-action: none`, so on a phone a thumb landing in the gaps between surfaces, or under a short list, couldn't scroll the page. Found while designing flat-tally, the first phone-first product.
- New tuning values `touchHold` (300 ms) and `touchSlop` (10 px) in `Stipple.defaults`, and `background.touch-hold` / `background.touch-slop` in `tokens/base.tokens.json`.
- The canvas is now `touch-action: manipulation` instead of `none`.
- A quick tap on the background no longer flashes the bright spotlight on touch devices. Mouse behaviour is unchanged.
- Added `tests/touch-scroll.html`.
- `stipple.css` changes only in the canvas's `touch-action` and its version header. Products update by re-vendoring both `src/` files; nothing in product code needs to change.

## 1.2.0 — 2026-12-16

- **New rule: send once** (`DESIGN.md` §11). A form or an action that writes is sent once; a second click, tap or Enter is dropped until the answer arrives. Found on a sign-in page built on Stipple: a double tap on "Verify" posted the same one-time code twice, the second post failed and the sign-in had to start over.
- **New: busy button.** `aria-busy="true"` on a button (or `.btn`) replaces its label with a 16 px spinner and keeps it at full strength while disabled. Reduced motion: a still ring. Motion tokens `spin` (700 ms) and `busy-release` (15 s).
- `examples/sign-in.html` gains a two-factor screen, and `examples/sign-in.js` has the reference implementation `sendOnce()` for server-rendered forms (drops repeats, disables after the submit event so the form data stays complete, releases after 15 s or on a back/forward-cache restore).
- Checklist (§16) and `AGENTS.md` list the rule. Products that already disable their buttons can switch their own busy class to `aria-busy="true"` (for example wohin's `.is-busy`).
- `stipple-bg.js` is unchanged apart from its version header.

## 1.1.2 — 2026-12-06

- **Fix: modal dialogs opened at the top of the document on a scrolled page.** The zero-specificity base rule that lifts every body child above the background canvas also matched a `<dialog>` placed directly under `<body>` and gave it `position: relative`. A modal dialog (`showModal()`, top layer) needs the browser's own `position: fixed`, and any author rule overrides that; with `relative` it was placed absolutely at the top of the document. On a long, scrolled page (for example a long form on a phone) the dialog opened out of view behind the blurred scrim, or the browser scrolled the page back to the top to focus it. The rule is now `:where(body > :not(canvas#stipple-bg):not(dialog))`, still specificity zero.
- Dialogs and their bodies also cap their height at 94 % of the *visible* viewport (`min(94vh, 94dvh)`, with a `94vh` fallback), so on phones with browser bars the bottom of a tall dialog is no longer cut off.
- Added `tests/scrolled-dialog.html`: scroll down, open the dialog, it must sit in the middle of the screen.
- Products that worked around this (e.g. `dialog[open] { position: fixed; inset: 0; margin: auto; height: fit-content; }`) can drop the workaround after updating. Non-modal dialogs (`show()`) directly under `<body>` now get the browser default (`position: absolute`, overlaying the page at their place in the flow) instead of `relative`.
- `stipple-bg.js` is unchanged apart from its version header.

## 1.1.1 — 2026-12-05

- **Fix: toasts appeared below the app instead of floating bottom right.** The base rule that lifts every body child above the background canvas, `body > :not(canvas#stipple-bg)`, weighed (1,0,2) because `:not()` takes the specificity of its argument (an id). It overrode `.toasts { position: fixed }` whenever the toast container was a direct child of `<body>`, as in `examples/app-shell.html`, so toasts rendered in normal flow after the app (off screen when the app is 100 % high). The rule is now `:where(body > :not(canvas#stipple-bg))`, specificity zero: unchanged for everything that doesn't position itself, and any class can now set `position`/`z-index` on a body child.
- Products that worked around this (e.g. `body > #toasts.toasts { position: fixed }`) can drop the workaround after updating. Check product CSS that sets `position` or `z-index` on a direct child of `<body>`: those rules were silently overridden before and now take effect.
- `stipple-bg.js` is unchanged apart from its version header.

## 1.1.0 — 2026-11-30

- **Click ripples are now far subtler.** They were a bright, thin ring running across the screen; now they're a faint, wide bloom.
  - Half the speed: 4.5 px per frame instead of 9.
  - Fade 1.7× faster: gone after about 0.8 s instead of 1.4 s.
  - About 3.5× wider: 90 px instead of 26.
  - About a third of the brightness: +0.2 instead of +0.55.
  - A much smaller push on the noise.
- The ring uses a cosine falloff instead of a linear edge, so it has no visible boundary.
- New options for `Stipple.init`: `rippleWidth`, `rippleAlpha`, `rippleGrow`, `ripplePush`. Before, these values were fixed in the code.
- Measured on the sign-in example: the peak brightness change just outside the card dropped from about 92 to about 32 (of 255), visible for roughly 0.3 s.

## 1.0.1 — 2026-11-30

- **Fix: huge, blurry dots on first visit.** On a cold cache (after clearing website data), some browsers (notably Safari) run `stipple-bg.js` before `stipple.css` applies, when the canvas still has its default 300×150 size. The background was drawn at that size and stretched to full screen until a reload. The canvas now tracks its own CSS size with a `ResizeObserver` (plus `load`), re-reads the theme tokens on every resize, and skips the reset when the size hasn't changed, so stroke state survives spurious resize events.
- Added `tests/late-css.html`, which reproduces the late-stylesheet case.

## 1.0.0 — 2026-11-30

First standalone release. Extracted and generalised from two products:

- **Sign-in page concept** (November 2026): the near-black dot grid at 20 px spacing, drifting noise patches, dim hover spotlight brightening on press, press-and-drag "stroking" with lag and momentum, click ripples, touch support, white primary button, no logos.
- **flowbench 0.12.4**: the full app layer and the hard-won rules:
  - light theme following the system, with `--dot-base` 2.4 so resting dots stay visible on white
  - only bare background (`data-bg`) reacts; no text selection when dragging on it
  - **performance budget**: ≤ 30 fps active, ~12 fps idle, ~4 fps unfocused, 0 hidden; batched drawing (≤ 48 draw calls, 2.6 → 0.85 ms/frame); the hidden cost of re-blurring frosted surfaces
  - top bar, segmented tabs (light-mode white segment), status line, cards, tables, dialogs, toasts
  - live feedback rules: progress that only grows, instant upload previews, live timers, labels changing at most once per second
  - chat conventions: auto-growing composer, send/stop in one button, follow-at-bottom (≤ 4 px) auto-scroll, append-only streaming
  - safe rendering: `textContent` only, a small markdown subset, CSP without inline scripts or styles

New in this release compared with the products:
- `stipple-bg.js` is a reusable module (`Stipple.init`, `Stipple.ripple`, `Stipple.bench`, `Stipple.defaults`) that auto-starts on `<canvas id="stipple-bg">`, with configurable ripple targets
- design tokens in the W3C Design Tokens format (2025.10), each linked to its CSS custom property
- measured contrast table, which documents that `--faint` is intentionally below WCAG AA
- idle pacing now actually reaches ~12 fps (flowbench's 83 ms timer plus the following display frame gave ~10 fps)
