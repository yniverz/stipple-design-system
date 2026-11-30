# Changelog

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
