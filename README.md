# Stipple design system

**Very dark, quiet, technical, "Apple-clean".** Frosted surfaces float on a living dot grid. Drifting noise lights up patches of dots, a spotlight follows the cursor, and pressing and dragging on the background strokes the noise like fur.

**Live examples:** https://yniverz.github.io/stipple-design-system/
(Interact with the background: hover, then press and drag. Switch your system between dark and light.)

| | |
|---|---|
| [`DESIGN.md`](DESIGN.md) | the specification: principles, tokens, components, background rules, performance budget, patterns, checklist |
| [`AGENTS.md`](AGENTS.md) | how a coding agent (or person) applies Stipple to a new project |
| [`src/stipple.css`](src/stipple.css) | tokens for dark and light, plus all components |
| [`src/stipple-bg.js`](src/stipple-bg.js) | the background, with no dependencies and safe under a strict CSP |
| [`tokens/`](tokens) | the values in the [W3C Design Tokens format](https://www.designtokens.org/) (2025.10) |
| [`examples/`](examples) | sign-in page and app shell (top bar, tabs, panels, gallery, table, dialog, toasts, chat) |

## Quick start

Copy `src/stipple.css` and `src/stipple-bg.js` into your project, then:

```html
<meta name="color-scheme" content="dark light">
<link rel="stylesheet" href="stipple.css">
<script src="stipple-bg.js" defer></script>

<body>
  <canvas id="stipple-bg" aria-hidden="true"></canvas>
  <main class="center" data-bg>
    <div class="auth surface">
      <h1>Sign in</h1>
      <p class="sub">Choose how you want to continue</p>
      <button class="primary block">Continue</button>
    </div>
  </main>
</body>
```

`data-bg` marks bare background. Only there does pressing and dragging stroke the dots. Inside surfaces, the UI behaves normally.

## Using it with AI coding agents

Add a line like this to a project's `AGENTS.md` / `CLAUDE.md`:

> UI follows the Stipple design system: https://github.com/yniverz/stipple-design-system. Read its AGENTS.md and DESIGN.md before building UI, and vendor `src/` unchanged.

## Origin

Stipple grew out of a sign-in page redesign and was hardened in [flowbench](https://github.com/yniverz/flowbench), where real-world use produced the performance budget and interaction rules. See [CHANGELOG.md](CHANGELOG.md).

The simplex noise in `stipple-bg.js` follows Stefan Gustavson's public-domain implementation.
