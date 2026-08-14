# 🎨 Chroma Lab — Color Picker Studio

A modern, production-ready **color picker application** built with **React 18 + Vite**. Pick, preview, compare, customize, save and export colors across HEX / RGB / HSL — with WCAG contrast analysis, harmony palettes, gradient generation, code snippets and color-blindness simulation, all wrapped in a glassmorphism UI with full keyboard + screen-reader support.

![tech](https://img.shields.io/badge/React-18.3-blue) ![vite](https://img.shields.io/badge/Vite-5-purple) ![a11y](https://img.shields.io/badge/a11y-WCAG%202.1-green)

---

## ✨ Features

### Core
| Feature | Description |
| --- | --- |
| 🎯 Interactive picker | Custom 2D **saturation/value square** + **hue slider** (pointer events + arrow-key support) |
| 🌈 RGB sliders | Live gradient-track sliders + numeric fields |
| 🔵 HSL sliders | Hue / saturation / lightness with color-coded tracks |
| 🎯 HEX input | Free-form input with validation & graceful error handling |
| 🔢 Value displays | HEX, `rgb(...)`, `hsl(...)` — each with one-click copy |
| 🔄 Live sync | All formats derive from one source of truth — every control updates all others in real time |
| ⚠️ Validation | Invalid hex codes rejected with inline `role="alert"` feedback |

### Advanced
| Feature | Description |
| --- | --- |
| ❤️ Save colors | Persisted saved-color library (Local Storage) |
| ⭐ Favorites | Star/unstar saved colors + filter by favorites |
| 📚 History | Auto-tracked recent colors (deduped, newest first, capped at 24) |
| 🎲 Random color | Vibrant random color generator (random hue / saturation / lightness) |
| 🌗 Dark / Light | Toggle + OS preference detection + persistence |
| 📥 / 📤 Import & export | JSON export / import with shape validation & merge |
| 🔍 Search | Filter saved colors by hex code |
| 🖌 Custom palettes | Name, save, delete & copy generated palettes |
| 🌈 Gradient generator | Two-color CSS linear gradients with angle + presets |
| 🎨 Harmonies | Complementary, analogous, triadic & monochromatic palettes |
| 💻 Snippets | Copy-ready **CSS**, **SCSS**, **Tailwind** and **CSS Variables** |
| 🎭 Vision simulation | Protanopia / deuteranopia / tritanopia preview |
| 📊 Accessibility | Relative luminance, contrast ratios, **WCAG 2.1 AA/AAA** ratings, best-text-color picker |

### Accessibility
- Full keyboard navigation (arrow keys move the picker handle, all controls focusable)
- Visible focus indicators (`:focus-visible`), skip-to-content link
- ARIA roles: sliders (`aria-valuenow`/`aria-valuetext`), switch, tabs, tablist, status/live regions, `aria-pressed`, `aria-invalid`
- Screen-reader announcements for copy + import actions
- `prefers-reduced-motion` and `forced-colors` support
- High-contrast light & dark themes

---

## 🚀 Getting Started

### Prerequisites
- **Node.js ≥ 18** (Node 20 recommended)
- npm or yarn

### Install & run

```bash
cd color-picker-app
npm install       # or: yarn
npm run dev       # start the dev server → http://localhost:5173
```

### Production build

```bash
npm run build     # bundles to dist/
npm run preview   # serve the production build locally
```

### Tests

```bash
npm test          # runs the color-converter unit tests (Node built-in assert, no framework)
npm run smoke     # server-side render smoke test (catches runtime errors)
```

---

## 🧠 Architecture

```
color-picker-app/
│
├── src/
│   ├── components/            # Presentational, controlled components
│   │   ├── Header.jsx             # Brand + random + theme toggle
│   │   ├── ThemeToggle.jsx        # role="switch" dark/light control
│   │   ├── ColorPreview.jsx       # Animated stage + WCAG analysis
│   │   ├── ColorPicker.jsx        # SV square + hue slider + native picker
│   │   ├── ColorFormats.jsx       # HEX input, RGB & HSL channels
│   │   ├── SavedColors.jsx        # History + library + import/export
│   │   ├── PaletteGenerator.jsx   # Harmony schemes + saved palettes
│   │   ├── GradientGenerator.jsx  # 2-color CSS gradients
│   │   ├── Snippets.jsx           # CSS / SCSS / Tailwind / CSS vars
│   │   ├── ColorBlindSim.jsx      # CVD preview
│   │   ├── CopyButton.jsx         # Reusable clipboard button + live region
│   │   └── Icons.jsx              # Inline SVG icon set
│   │
│   ├── hooks/
│   │   ├── useColor.js            # Single source of truth for color state
│   │   └── useLocalStorage.js     # Persistent state + cross-tab sync
│   │
│   ├── utils/
│   │   ├── colorConverter.js      # HEX/RGB/HSL/HSV conversions + parsing
│   │   ├── paletteGenerator.js    # Harmonies + gradient builder
│   │   └── accessibility.js       # Luminance, contrast, WCAG, CVD matrices
│   │
│   ├── App.jsx                # Composition root
│   ├── App.css                # Component styles (glassmorphism)
│   ├── index.css              # Design tokens, base & a11y styles
│   └── main.jsx               # Entry point
│
├── scripts/
│   └── ssr-smoke.mjs          # Server-render smoke test
├── tests/
│   └── converters.test.mjs    # Unit tests for the color math
├── index.html
├── package.json
└── vite.config.js
```

### Key design decisions

- **One source of truth.** `useColor` stores the color as integer RGB; HEX, HSL and HSV are *derived* with `useMemo`. Every control writes through a single setter, so all formats can never fall out of sync — no duplicated state to reconcile.
- **Commit vs. tweak.** Dragging a slider updates the color live, but a color only enters the history list on *commit* (slider release, Enter, swatch click, random). A single drag therefore adds one history entry, not dozens.
- **Controlled components.** All components are presentational and receive values + callbacks from `App`, keeping them reusable and easy to test.
- **Pure utils.** All color math lives in side-effect-free functions covered by unit tests (including randomized round-trip tests).
- **Resilient persistence.** `useLocalStorage` swallows storage errors (private mode, quota), lazily reads on first render, and syncs across tabs via the `storage` event.

---

## 🖱 Usage Guide

1. **Pick a color** — drag in the saturation/value square, move the hue slider, use the OS picker, or type a hex code.
2. **Fine-tune** — use the RGB / HSL sliders and numeric fields in *Color Formats*; everything updates in real time.
3. **Check accessibility** — the *Live Preview* card shows luminance, contrast ratios and WCAG ratings for the current color on white and black.
4. **Save & organize** — press **♥ Save** (or star a recent color). Search, favorite-filter, delete and re-apply from the library.
5. **Generate** — build harmony palettes, gradients, or grab copy-ready CSS / SCSS / Tailwind / CSS-variable snippets.
6. **Portability** — **Export** your whole library as JSON and **Import** it on any other machine/browser.

---

## 🧰 Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Unit tests for color conversions, palettes & accessibility |
| `npm run smoke` | Server-side render smoke test |

---

## 🌍 Persistence

All user data is stored in `localStorage` under these keys:

| Key | Contents |
| --- | --- |
| `cp_history` | Recent colors (hex strings) |
| `cp_saved` | Saved colors `[{ hex, fav, ts }]` |
| `cp_palettes` | Saved palettes `[{ id, name, colors }]` |
| `cp_theme` | `'light'` \| `'dark'` |

---

## 🛠 Tech Stack

- **React 18** — functional components, hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`)
- **Vite 5** — fast dev server + optimized builds
- **Vanilla CSS** — design tokens via CSS custom properties, glassmorphism, no UI framework

---

## 📄 License

MIT — free to use in personal and commercial projects, including portfolios.
