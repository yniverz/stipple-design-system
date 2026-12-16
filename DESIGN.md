# Stipple — design specification

**Version 1.3.0** · very dark, quiet, technical, "Apple-clean". Frosted surfaces float on a living dot grid.

Stipple is a design system for tools and web apps: dashboards, admin UIs, generators, chat assistants, and sign-in pages. This document is the source of truth for *rules and intent*. The files in `src/` are the source of truth for *exact values and behaviour*. If the two disagree, the code wins and this document gets fixed.

- `src/stipple.css`: tokens (dark and light) and all components
- `src/stipple-bg.js`: the background (dot grid, noise, spotlight, stroking, ripples, frame pacing)
- `tokens/*.tokens.json`: the same values in the W3C Design Tokens format (2025.10), for tools
- `examples/`: working pages that show every rule below. Copy from them rather than re-inventing.

---

## 1. Principles

1. **Quiet by default.** The page is near-black, and the content is the only thing with contrast. Headings are small. There's one accent, and it's the text colour itself (white in dark mode, near-black in light mode); there is **no brand hue**.
2. **Decoration stays in the background.** The dots never compete with content. They're playful only where the background is bare, and never get in the way of working with the UI.
3. **No decorative images.** No hero pictures, illustrations or stock imagery. A small brand mark in the top bar is fine. Sign-in pages show no logo at all, only third-party sign-in icons (Google, GitHub and so on).
4. **No surprise work.** Animation must be cheap when nothing happens: hard frame caps, slower idle pacing, a full stop when hidden. Feeling "alive" must never cost battery.
5. **Feedback is immediate and honest.** Every wait is visible: uploads, queueing, model loading, thinking and generating all show live progress and elapsed time. Progress never goes backwards.
6. **Familiar over novel where people have habits.** Chat composers, send/stop, Enter to send and native dialogs behave the way people already expect.
7. **No invisible magic.** If a rule matters (a limit, a filter, a reason something is disabled), it's shown in the UI and checkable. Decorative status text must not imply facts the page doesn't know.

## 2. Themes

- **Dark is the default.** There's a light variant too.
- The theme **follows the system setting** (`prefers-color-scheme`) and switches live. There's **no manual toggle**.
- Every colour comes from a CSS custom property. Components never hard-code colours. The only exceptions are image overlays, where white text on a dark gradient sits above arbitrary pictures.
- The background dots read their colour from the same tokens, so the theme switch recolours them too.

## 3. Tokens

| CSS property | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#08090a` | `#f5f5f6` | page |
| `--card` | `rgba(14,15,17,.86)` | `rgba(255,255,255,.84)` | frosted surfaces |
| `--card-solid` | `#0e0f11` | `#ffffff` | no-blur fallback, sticky table heads, `<option>` |
| `--fill` / `--fill-hi` | white 3 % / 5 % | black 2.5 % / 4.5 % | inputs, wells / hover |
| `--line` / `--line-hi` | white 7 % / 14 % | black 8 % / 16 % | hairlines / hover |
| `--focus` / `--focus-ring` | white 28 % / 6 % | black 32 % / 6 % | focus border / 3 px ring |
| `--text` / `--muted` / `--faint` | `#ededef` / `#8a8f98` / `#5b6068` | `#121316` / `#5f646c` / `#9a9fa7` | body / labels / meta, placeholders |
| `--primary-bg` / `-hover` / `--primary-text` | `#f2f2f3` / `#fff` / `#0a0a0b` | `#121316` / `#000` / `#fff` | primary button |
| `--ok` (+ `--ok-glow`) | `#3ddc84` | `#16a34a` | status dot |
| `--err-*` / `--warn-*` | soft red / amber tints with a 1 px tinted border | same, darker text | notes, danger |
| `--scrim` | `rgba(4,5,6,.62)` | `rgba(245,245,246,.6)` | dialog backdrop (plus 6 px blur) |
| `--dot-rgb` / `--dot-gain` / `--dot-base` | `235,236,240` / 1 / 1 | `18,19,22` / .85 / **2.4** | background dots |

`--dot-base` only scales the *resting* dots. Dark dots on near-white read much fainter than light dots on near-black, so without the 2.4× boost the light theme's grid is invisible.

**Radii:** dialog 18 · card 16 · top bar 14 · tile, toast and toolbar 12 · control 10 · small button 8 · chips and round buttons fully round.
**Shadows:** `--shadow` (panels, dialogs, toasts) and `--shadow-sm` (cards, top bar). Both are deep and soft, with a hairline ring.

## 4. Typography

- **Sans:** `ui-sans-serif, -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", system-ui, sans-serif`, 14 px / 1.5, antialiased. Don't download webfonts.
- **Mono:** `ui-monospace, "SF Mono", SFMono-Regular, Menlo, monospace`. Use it for **meta data**: timestamps, token and item counts, ids, tags, table headers, the status line, progress details.
- **Headings are small and quiet:** 15–18 px, weight 600, letter-spacing −0.01em. 20 px / 550 is the maximum, used only on single-card pages like sign-in.
- **Uppercase** is reserved for tiny mono labels (status line, badges, table headers, dividers), letter-spaced .04–.08em.

## 5. Surfaces and elevation

- Everything sits on **frosted surfaces floating on the dot grid**: `background: var(--card)`, `backdrop-filter: blur(14px) saturate(120%)`, a 1 px `--line` border and a soft deep shadow. This applies to the top bar, panels, cards, toolbars, dialogs and toasts.
- Surfaces don't touch the window edges or each other. **There's a 16 px gap everywhere** (12 px on mobile), so the grid shows between them. The gaps are bare background (§7).
- **Stacking:** the canvas is `position: fixed; z-index: 0`, and every other direct child of `<body>` gets `position: relative; z-index: 1` so it sits above it. That base rule is wrapped in `:where()` and has **zero specificity** on purpose: components that are body children and position themselves (toasts are `position: fixed`, bottom right, `z-index: 50`) must win with a plain class. Before 1.1.1 the id inside `:not(canvas#stipple-bg)` gave the rule a weight of (1,0,2), which beat `.toasts` and dropped the toasts into normal flow below the app (off screen when the app is 100 % high). Never raise this rule's specificity again. **`<dialog>` is excluded** (`:not(dialog)`, since 1.1.2): a modal dialog lives in the browser's top layer and depends on the browser's own `position: fixed`, which any author rule overrides. With `position: relative` the open dialog was placed absolutely at the top of the document, so on a scrolled page (a long form on a phone) it opened out of view behind the scrim, or `showModal()` jumped the page back to the top to focus it. Don't give dialogs a `position` of their own.
- Content inside a surface uses `--fill` wells and `--line` dividers. Never nest frosted surfaces inside frosted surfaces.
- **Selected** items get a full-contrast outline (`--text` border plus a 1 px ring). **Deactivated** items are dimmed to 55 % opacity, or 85 % on hover or focus.

## 6. Background: look

- A **20 px grid** of 0.9 px dots at rest alpha **0.13**, with a **vignette** fading them toward the edges.
- **Drifting noise patches:** two layers of simplex noise drift in different directions, so large soft patches light up, move *and* change shape. Only the top of the noise lights dots (threshold 0.1).
- **Dots never leave the grid.** Only brightness and size change.
- **Spotlight:** a 150 px radius. Hovering gives a dim glow (+0.30). **Pressing** brightens it (+0.75), easing in and out.
- **Stroking:** press-and-drag "strokes" the noise like fur. An invisible hand trails the pointer, so the effect arrives a beat late, carries on with momentum, and settles over about 3.5 s. **Hovering alone never disturbs the noise.**
- **Ripples:** clicking a control sends a faint, wide, slow bloom outward from its centre: a 90 px soft ring with cosine falloff, about +0.2 brightness, travelling about 270 px/s and gone after about 0.8 s. It's meant to be *barely* noticed, mostly as a glow peeking out around the surface the control sits on. Ripples never block or delay the click.
- `--dot-rgb`, `--dot-gain` and `--dot-base` set colour and brightness per theme.
- All tuning values live in `Stipple.defaults` (see `src/stipple-bg.js`). **Don't change them per product.** If a product genuinely needs it, pass overrides to `Stipple.init` and write down why.

## 7. Background: interaction rules

1. **Only bare background reacts.** That's the canvas, or an element that *itself* carries `data-bg`: the app root, a view container, a gallery grid, an empty-state text. **Children of `data-bg` elements don't count.**
2. Working inside panels, cards, dialogs or inputs never strokes the dots. Moving onto a surface fades the spotlight out.
3. **Pressing on bare background never selects text** (the browser's default is prevented). It still removes focus from a field, just as a normal click would, and clears an existing selection.
4. Hint and empty-state texts on the background are `user-select: none` (`.empty`, `.bg-text`).
5. **Touch and pen: scroll first, hold to stroke.** A finger drag on the background **scrolls the page**, as on any other page. Only a finger that **rests on bare background for 300 ms** (`touchHold`, moving less than 10 px, `touchSlop`) becomes a press: the spotlight brightens, dragging strokes the dots, and the page doesn't scroll until the finger lifts. A quick tap does nothing; there's no hover on touch. Each new touch starts where the finger lands. The canvas has `touch-action: manipulation`.
   *Why:* until 1.2 the canvas had `touch-action: none` and every touch was a press. That was fine on desktop tools, but on a phone the thumb often lands in the 12 px gaps or the empty space under a short list, and then the page wouldn't scroll. Found while designing flat-tally, the first phone-first product. Stroking is a delight, scrolling is the job, so scrolling wins and stroking moves behind a short hold.
   - The hold is cancelled by moving more than `touchSlop`, by lifting, by a second finger, or when the browser takes the touch over for scrolling (`pointercancel`).
   - While a touch press lasts, a non-passive `touchmove` listener prevents scrolling, and the Android long-press context menu is suppressed.
6. **`prefers-reduced-motion`:** one static frame. No drift, stroking, spotlight, ripples or pulsing dots.

## 8. Background: performance budget

These rules are **mandatory**. An early version kept Safari's graphics process at ~120 % CPU.

| Situation | Frame rate |
|---|---|
| pointer on bare background, pressing, or a stroke/ripple still moving | **≤ 30 fps**, hard cap, including on 60/120 Hz displays |
| idle (only the slow drift) | **~12 fps**, which looks identical |
| window not focused | **~4 fps** |
| tab hidden | **0** (stopped) |

- Idle frames are scheduled with a **timer**, so the browser can sleep between them. Returning activity wakes the loop **immediately**.
- **Batched drawing:** dots are bucketed into 48 brightness levels, with one path and one fill per level. That's ~4,000 → ≤ 48 draw calls, and 2.6 ms → 0.85 ms per frame at 1600×1000.
- Per-size data (the vignette) is computed once per resize. Canvas resolution is capped at **2×** device pixels.
- **The canvas follows its own CSS size** (`ResizeObserver`, plus window `resize` and `load`), not only the window size. On a cold cache, some browsers (notably Safari) run the script before the stylesheet applies, while the canvas is still the default 300×150. Without this, that low-resolution bitmap gets stretched to full screen and the dots look huge and blurry until a reload. Theme tokens are re-read on every resize for the same reason. Regression test: `tests/late-css.html`.
- **Glass costs:** every frosted surface re-blurs whatever is behind it each time the canvas changes. Fewer background frames therefore also means fewer blur passes, which is the biggest hidden cost of glass on an animated background. If a product is still too heavy, **reduce blur on large surfaces first** (smaller radius, or `--card-solid`).
- **Measuring:** `Stipple.bench()` returns `{ msPerFrame, dots, canvas }` for the drawing alone, with no frame pacing. Reference: flowbench measured **0.85 ms per frame at 1600×1000** on a laptop with hardware acceleration. Without a GPU (headless CI browsers, software rendering), the same code measures about 2.5 ms, so compare against the reference on similar hardware, not across machines. A clear jump against an earlier measurement on the same machine is a regression.

## 9. Layout

- **App shell:** a floating frosted **top bar** (12 px from the window edges, radius 14) holds the brand, a segmented **tab** control, the **status line**, the signed-in user (email plus a mono role badge) and global actions. Views below it are floating surfaces with 16 px gaps.
- **Two-pane views:** a fixed-width side panel (≈ 260–384 px) plus a flexible main area.
- **Single-card pages** (sign-in, errors, "sign in required"): a centred card, max-width 360 px, padding `36px 28px 28px`, heading 20 px centred, sub 13 px `--muted`.
- **No horizontal scrolling, ever:**
  - Grids use `repeat(auto-fill, minmax(…, 1fr))` with `grid-auto-rows: max-content`, so they wrap and scroll vertically.
  - **Hide empty grids** (`.grid:empty`). Otherwise "always show scroll bars" settings show a stray bar.
  - Long text truncates with an ellipsis or wraps with `overflow-wrap: anywhere`.
- **Mobile (< 860 px):** everything stacks with 12 px gutters, and the status line wraps under the tabs. Hover-only affordances become always visible (`@media (hover: none)`).
- **Empty states:** quiet, centred, `--faint` text placed directly on the background, unselectable.

## 10. Components

| Component | Rules |
|---|---|
| **Button** (default) | `--fill`, hairline border, weight 500, radius 10, press scale .99, transitions 150 ms |
| **Primary** | solid `--primary-bg`, weight 600. **One per view** |
| **Ghost** | transparent, `--muted` text. Fills on hover |
| **Danger** | `--err-strong` text, red tint on hover. Never solid red |
| **Small** | 13 px, radius 8 |
| **Icon / round** | 32–34 px circles (attach, send) |
| **Busy** | the button that was sent shows a 16 px spinner instead of its label (`aria-busy="true"`), at full strength; the other actions of its form or panel are disabled. See §11 "Send once" |
| **Connector** | full-width list action: icon left, `→` right (sign-in providers, menus) |
| **Inputs** | `--fill`, hairline border. Focus brightens the border plus a 3 px `--focus-ring`. Custom select chevron. Labels 12 px `--muted` above |
| **Focus** | `:focus-visible` gets a 2 px `--focus` outline, offset 2. Never remove it |
| **Tabs** | segmented control. Dark: the active segment is a lighter fill with an inset hairline. Light: a **white segment with a small shadow on a grey track** (without it, the active tab is unclear) |
| **Status line** (`.pill`) | 11 px mono uppercase with a 6 px dot. `ok` pulses green, `bad` is red, neutral is faint |
| **Notes** | `.note.err` / `.note.warn`: tinted background, 1 px tinted border, 13 px |
| **Tag / badge / chip** | tag = mono on `--fill`. Badge = tiny mono uppercase outline (roles). Chip = round filter. Active chip = primary colours |
| **Divider** | hairline, optionally with a tiny uppercase label ("or") |
| **Cards** | radius 14, `--shadow-sm`. Optional top-left checkbox, half-visible until hover or checked. Meta row underneath (title, mono time, star) |
| **Tables** | mono uppercase 11 px headers in `--faint`, hairline rows, numbers in mono |
| **Dialogs** | native `<dialog>` opened with `showModal()`, radius 18, blurred scrim (6 px), **sticky frosted header with a Close button**. Always centred in the visible viewport, wherever the page is scrolled; at most 94 % of the visible height (`dvh`), the body scrolls inside |
| **Toasts** | bottom right, frosted. **Auto-hide after 3.5 s (errors after 9 s)** |

## 11. Feedback and progress

- **Progress bar:** 2 px at the bottom edge of the item it belongs to. **It only ever grows.**
- **Live details** in mono: stage (in sans, bold), then step, node or count, and time left. Queues say how many are ahead.
- **Waiting is labelled with a live timer**, for example "Waiting for model … 8 s", plus a hint when something is loading.
- **Uploads show up immediately**, everywhere: a dimmed local preview with a percentage label and a 3 px bar, then "processing…", then the real item.
- **Drag and drop:** whole areas accept files and show a dashed overlay ("Drop images to attach them"). A file dropped anywhere else **never makes the browser navigate away**.
- **Send once.** A form or an action that writes is sent once: the first click, tap or Enter wins, every later one is dropped until the answer arrives. The button used shows the busy spinner, the other actions of its form or panel are disabled. *Why:* a double tap on "Verify" posted the same one-time code twice; the second post failed and the whole sign-in had to start over. The same goes for anything that isn't safe to repeat: create, pay, send, approve.
  - Block the repeat with a flag set on the first `submit`, not only by disabling the button: Enter in a field submits even when the button is disabled.
  - Disable the controls **after** the submit event (`setTimeout(…, 0)`), or the browser leaves them and the submitter's value out of the form data.
  - With no answer after **15 s**, give the buttons back (the request may have died). A page restored from the back/forward cache (`pageshow` with `persisted`) starts fresh.
  - When the answer is an error on the same page, the buttons come back at once, with the error next to them.
  - Steppers and toggles that change one value in place (+/−) are exempt: they may be tapped quickly.
  - Reference implementation for server-rendered forms: `examples/sign-in.js` (`sendOnce`).
- **Live labels change at most once per second.** Safari drops clicks on text that's replaced while you press.
- **Streaming text is appended, never rewritten**, so scrolling and selecting inside it keeps working.

## 12. Pattern: chat (optional module)

- **Composer:** one rounded box (radius 18) that grows with its text up to **240 px**, and only scrolls beyond that. **Measure its height only while it's visible**; measuring a hidden one leaves a stray scrollbar.
  - Bottom row: round outlined **+** attach at the left, then a mono token counter and a hint, then a round filled **↑** send at the far right that becomes **■** stop while an answer is written. **There's no separate Stop button.**
  - **Enter** sends, **Shift+Enter** adds a new line. Pasting and dropping images attaches them.
- **Messages:** the user's are right-aligned bubbles (radius 14, smaller bottom-right corner). The assistant's are left-aligned full-width text. Per-message actions (Copy, Edit, Retry, Fork) appear on hover, and are always visible on touch.
- **Edit and Retry** work in place and replace what came after; the edit box says how many messages that affects. **Fork** is the only way to branch.
- **Thinking:** a collapsed line, "Thinking … 12 s", with a gentle pulse and a live timer. It can be opened while it streams and **stays the way the user left it**.
- **Auto-scroll:** it follows new text **only while the user is at the very bottom (≤ 4 px)**. Any scroll up (wheel, finger or scrollbar) stops following immediately. An 80 px tolerance felt like being pulled back. Only the message being written re-renders, so scroll position and open/closed states survive.
- **Robustness:** long-running work runs on the server. Leaving, switching or reloading only detaches the view, and coming back re-attaches it. Only Stop stops. The rest of the UI never locks while one answer streams.
- **Token counter:** mono, counts live. Hovering shows the details and how full the context is.

## 13. Accessibility

- **Contrast (measured against `--bg` and the blended `--card`):**

  | | dark | light | WCAG AA (4.5:1) |
  |---|---|---|---|
  | `--text` | 17.0 : 1 | 17.1 : 1 | pass |
  | `--muted` | 6.1 : 1 | 5.5 : 1 | pass |
  | `--faint` | **3.2 : 1** | **2.4 : 1** | **fails** |
  | `--err-text` / `--warn-text` | 10.5 / 13.1 : 1 | 6.0 / 5.1 : 1 | pass |

  **`--faint` is below AA on purpose:** it's the "quiet" layer. It's allowed only for text the user doesn't need in order to act: decorative status, timestamps next to a readable title, placeholders that repeat their label, empty-state hints. Anything a user must read to make a decision (errors, values, labels, instructions) uses `--muted` or `--text`. Products with accessibility requirements should raise `--faint` (for example, light `#787d85` ≈ 3.8 : 1, `#6b7078` ≈ 4.6 : 1 for full AA) and note the deviation.
- Visible `:focus-visible` everywhere. Logical tab order. Native elements first (`<button>`, `<dialog>`, `<details>`, `<select>`).
- The canvas is `aria-hidden`. Tabs use `role="tab"` / `aria-selected`. Icon-only buttons have an `aria-label`.
- Honour `prefers-reduced-motion` (§7.6) and `prefers-color-scheme` (§2).

## 14. Security-minded rendering

- **User and model text is always set as text** (`textContent`), **never `innerHTML`**.
- Markdown is a **small safe subset**: paragraphs, lists, headings, bold, inline and fenced code. Build DOM nodes; never inject HTML strings.
- **No inline scripts and no `style=""` attributes**, so products can ship a strict CSP (`script-src 'self'; style-src 'self'`). Setting `element.style` from a script file is allowed. `stipple-bg.js` is a plain file and needs no inline code.

## 15. Do / don't

| Do | Don't |
|---|---|
| Let the grid show in 16 px gaps between surfaces | Put surfaces edge to edge, or nest glass in glass |
| Use mono for every number that changes | Use mono for prose |
| Use one primary button per view | Use colour to create hierarchy (no blue links, no brand hue) |
| Mark empty containers `data-bg` | Let presses inside panels stroke the dots |
| Keep headings ≤ 18 px | Add hero headings, gradients or illustrations |
| Pace animation by activity | Run anything at the display's refresh rate forever |
| Show live progress and timers | Show spinners without text or time |
| Label decorative status truthfully | Show a "secure connection" claim the page can't verify |

## 16. Acceptance checklist (for any product using Stipple)

- [ ] Dark default, live switch to light with the system. Dots are visible in both.
- [ ] Surfaces float with 16 px gaps (12 px on mobile). There's no horizontal scrolling at any width.
- [ ] Hover gives a dim spotlight. Press brightens it. Press-and-drag strokes with lag and momentum. Hover never moves the noise.
- [ ] On a phone (or touch emulation): dragging on the background, including the gaps between surfaces, scrolls the page. Press-and-hold, then drag, strokes and doesn't scroll. A tap does nothing (`tests/touch-scroll.html`).
- [ ] Inside panels, cards, dialogs and inputs, the dots never react. Dragging on the background selects no text.
- [ ] Clicks give only a faint ripple, and never delay navigation or submission.
- [ ] Dialogs open centred in the visible screen on a scrolled page, at desktop and phone width, and the page doesn't jump (`tests/scrolled-dialog.html`).
- [ ] Idle: about 12 fps. Unfocused: about 4 fps. Hidden: 0. Active: ≤ 30 fps. `Stipple.bench()` is in line with the reference in §8 (about 1 ms at 1600×1000 on a laptop with a GPU).
- [ ] Reduced motion: completely static.
- [ ] Every wait shows live progress or a timer. Uploads appear immediately.
- [ ] Double-clicking a submit button, or pressing Enter twice, sends once. The button shows the busy spinner until the answer.
- [ ] No `innerHTML` with user or model text, no inline scripts or styles, and the strict CSP works.
- [ ] Keyboard: visible focus everywhere, Enter/Escape behave natively.
