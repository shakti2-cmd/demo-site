# Design System — `noelayala.dev` (Warm Editorial Studio)

> **Version:** `v0.243.0`  
> **Archetype:** Warm Editorial Studio (`Anthropic` + `Retool` Hybrid)  
> **Visitor Mode:** Persuade + Experience (agency landing page + interactive demo portfolio)  
> **Architecture:** Zero-build static HTML5, CSS3 (`tokens.css` + `styles.css`), Vanilla JS (`app.js`), deployed on Cloudflare Workers Static Assets Free Tier.

---

## 1. Visual Theme & Atmosphere

- **Surface Polarity:** Light-first **Warm Ivory** (`#FAF9F5`) alternating with **Warm Bone** (`#EFECE4`), anchored by one deliberate **Deep Charcoal** (`#151515`) showcase band (`#work`) so colored live demo previews stand out cleanly without glow blobs or gradients. Includes a full **Warm Charcoal** (`#141413`) Dark Mode toggle (`data-theme="dark"`).
- **Visual Density & Tone:** Calm, editorial, print-inspired clarity aimed at local and regional US/AU small business owners. High reading comfort (`65ch` max prose measure), generous section separation, crisp `1px` structural hairlines, and zero SaaS neon or glassmorphism clutter.
- **Photography & Specimen Ratio:** Clean browser + mobile specimen frames using real `.webp` client demo assets with `1px` inset hairlines (`oklch(0 0 0 / 0.1)` in light mode, `oklch(1 0 0 / 0.1)` in dark mode). No decorative background stock textures behind text sections.

---

## 2. Color Palette & Roles

All components reference semantic tokens from `tokens.css`—never raw hexes inside component selectors.

### Light Mode (Default — Warm Editorial Ivory)
| Token | Hex | Role | Contrast Notes |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F5` | Primary page canvas (Hero, Reviews, Included, FAQ) | Base canvas |
| `--bg-band-alt` | `#EFECE4` | Alternating band (Packages, Process & About, Contact) | Subtle warm tonal separation |
| `--bg-surface` | `#FFFFFF` | Cards, form inputs, comparison table | Crisp foreground plane |
| `--bg-surface-hover` | `#F5F2EA` | Subtle row/button hover surface | `>=8%` lightness shift on interactive rows |
| `--bg-anchor-dark` | `#151515` | `#work` live portfolio showcase band | High-contrast dark anchor |
| `--bg-anchor-card` | `#1E1D1B` | Cards inside `#work` dark band | Elevated warm charcoal |
| `--text-ink` | `#151515` | Headings, strong values, primary labels | `17.5:1` on `#FAF9F5` |
| `--text-body` | `#32302D` | Body prose, list items | `12.6:1` on `#FAF9F5` |
| `--text-muted` | `#5F5B55` | Captions, secondary metadata, muted labels | `6.3:1` on `#FAF9F5` / `5.5:1` on `#EFECE4` |
| `--text-on-dark` | `#EDEBE6` | Body text on `#151515` dark band (avoids `#FFFFFF` halation) | `15.4:1` on `#151515` |
| `--text-on-dark-muted` | `#B8B3AA` | Secondary text on `#151515` dark band | `8.5:1` on `#151515` |
| `--border-hairline` | `#DBD6CA` | Card edges, table borders, section dividers | Clean structural separation |
| `--border-strong` | `#B8B1A2` | Form controls, secondary button borders | `>=3:1` UI boundary |
| `--accent-primary` | `#B44C2E` | Primary CTA fill, active focus ring, featured top rule | `5.5:1` with `#FFFFFF` text |
| `--accent-hover` | `#943B21` | Primary CTA hover state | `>8%` darker lightness shift |
| `--accent-text` | `#A03F23` | Inline accent links & small accent labels | `6.3:1` on `#FAF9F5` |
| `--accent-tint` | `#F6E6E0` | Subtle active pill / tag tint | Used sparingly |
| `--status-success` | `#1E6B4B` | Form success feedback & confirmed states | `6.1:1` on `#FFFFFF` |
| `--status-error` | `#B42318` | Validation error text & borders | `6.2:1` on `#FFFFFF` |

### Dark Mode (`[data-theme="dark"]` — Warm Charcoal)
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#141413` | Primary dark canvas |
| `--bg-band-alt` | `#1C1B19` | Alternating warm charcoal band |
| `--bg-surface` | `#21201D` | Elevated card & input surface |
| `--bg-surface-hover` | `#2A2825` | Interactive hover surface |
| `--bg-anchor-dark` | `#0E0E0D` | `#work` showcase band |
| `--text-ink` | `#F5F3EE` | Headings & primary labels |
| `--text-body` | `#DDD9D0` | Body prose (prevents pure-white halation) |
| `--text-muted` | `#A6A095` | Secondary metadata (`>=5.4:1` on `#141413`) |
| `--border-hairline` | `#312F2B` | Structural hairlines |
| `--border-strong` | `#4B4842` | Control borders (`>=3:1` contrast) |
| `--accent-primary` | `#D46545` | Terracotta action fill (paired with `#141413` text at `5.4:1`) |
| `--accent-hover` | `#E3795A` | Lighter hover shift |
| `--accent-text` | `#E68265` | Inline accent text on dark canvas (`6.1:1`) |

---

## 3. Typography Rules

- **Display / Headings:** `'Source Serif 4'`, `'Source Serif 4 Fallback'`, `Georgia`, `'Times New Roman'`, `serif` (weights `600`, `700`; optical sizing active).
- **Body / UI:** `'Source Sans 3'`, `'Source Sans 3 Fallback'`, `system-ui`, `-apple-system`, `'Segoe UI'`, `sans-serif` (weights `400`, `500`, `600`).
- **Numbers / Prices / Indices:** `'JetBrains Mono'`, `ui-monospace`, `SFMono-Regular`, `Consolas`, `monospace` (`500`) + `font-variant-numeric: tabular-nums` on all prices, ratings (`4.9/5`), table columns, step numbers, and years.
- **Scale & Metrics:**
  - Hero `h1`: `clamp(2.25rem, 4.2vw, 3.5rem)`, `font-weight: 700`, `line-height: 1.08`, `letter-spacing: -0.03em`, `text-wrap: balance`.
  - Section `h2`: `clamp(1.75rem, 3vw, 2.45rem)`, `font-weight: 700`, `line-height: 1.14`, `letter-spacing: -0.02em`, `text-wrap: balance`.
  - Card `h3`: `clamp(1.2rem, 1.8vw, 1.45rem)`, `font-weight: 600`, `line-height: 1.24`, `letter-spacing: -0.015em`.
  - Body prose: `1rem` (`16px`) to `1.0625rem` (`17px`), `line-height: 1.58`, `max-width: 65ch`, `text-wrap: pretty`.
  - Form inputs (`input`, `select`, `textarea`): `font-size: max(16px, 1rem)` to prevent iOS Safari auto-zoom.
  - Micro-labels / captions: `>= 0.75rem` (`12px`), never below `10px`.

---

## 4. Component Stylings

- **Primary Buttons (`.btn-primary`):** Solid `var(--accent-primary)`, `var(--accent-fg)`, `border-radius: 6px`, `min-height: 44px`, `padding: 11px 20px`, `font-weight: 600`, `touch-action: manipulation`, `user-select: none`. `:active` applies `transform: scale(0.97)`.
- **Secondary Buttons (`.btn-secondary`):** Transparent or `var(--bg-surface)` fill, `1px solid var(--border-strong)`, `var(--text-ink)`, `border-radius: 6px`, `min-height: 44px`.
- **Disabled Controls:** `opacity: 0.4; cursor: not-allowed;` (never `0.5`).
- **Cards (`.rate-card`, `.work-feature-row`, `.contact-form-card`):** `border-radius: 8px`, `border: 1px solid var(--border-hairline)`, zero static `box-shadow` (elevation comes from surface contrast and crisp hairlines). Concentric inner geometry: `8px` outer card -> `6px` inner controls/inputs -> `4px` inner badges/thumbnails.
- **Project Preview Frames:** `outline: 1px solid var(--img-hairline); outline-offset: -1px;` on all screenshot and photo frames.
- **Focus States:** Global `:focus-visible { outline: 2px solid var(--accent-primary); outline-offset: 2px; }`.
- **Navigation Header:** Sticky `68px` bar with `1px` bottom hairline, logo (`width="76" height="30"`), 5 anchor links, icon-compact theme toggle (`Dark Mode` / `Light Mode`), and single `Book Call` button.

---

## 5. Layout Principles

- **Container:** `max-width: 1200px`, `padding-inline: 24px` (`16px` at `<= 480px`), `width: 100%` (never `100vw`).
- **Vertical Rhythm:** `88px` section padding on desktop (`56px` on `<= 767px`), separated by `1px solid var(--border-hairline)` and alternating `#FAF9F5` / `#EFECE4` / `#151515` bands.
- **Structural Diversity (No Repeated Card Grids):**
  - Hero: Asymmetric 60/40 split + 3-column hairline proof bar (`min-height: min(680px, calc(100svh - 68px))`).
  - `#work`: 2 alternating wide editorial feature rows + 2-column secondary pair inside `#151515` dark band.
  - `#reviews`: 5/7 asymmetric featured pull-quote + hairline-stacked client quotes.
  - `#packages`: Unified 3-column pricing table (only Option A carries a `3px` top Terracotta rule—no multi-color neon cards) + horizontal comparison ledger.
  - `#included`: 4/8 sticky heading + numbered hairline specification list (`01`–`06`).
  - `#process` & `#why-us`: 5/7 split pairing sticky founder standards with a vertical 3-step numbered timeline.
  - `#faq`: 4/8 split with clean hairline accordion + sticky question prompt.
  - `#contact`: 2-column form + 15-minute consultation card.

---

## 6. Depth & Elevation

- **Flat Editorial Hierarchy:** Prefer `1px` structural hairlines and surface polarity over drop shadows.
- **Modals (`<dialog>`):** Native top-layer `<dialog>` with `rgba(21, 21, 21, 0.64)` backdrop (zero heavy page-wide card blur), `max-height: min(90dvh, calc(100dvh - 24px))`, and `overscroll-behavior: contain`.
- **Scroll Behavior:** `scroll-padding-top: 84px` on `html` so sticky header never covers anchor targets.

---

## 7. Do's and Don'ts (Taste Rules & Hard Anti-Slop Bans)

- **Never** use purple/indigo-to-cyan gradients, ambient radial glow blobs, `backdrop-filter` glassmorphism cards, or zero-offset colored glow halos.
- **Never** repeat identical 3-column "icon-in-a-colored-box" feature grids, section eyebrow pills, `01 // ...` faux-code tags, sparkle `✨` glyphs, or pulsing status dots on the landing page.
- **Never** overlap header controls or float stacked bottom bars over page CTAs or footer links on `390px` mobile.
- **Never** use `transition: all` or animate layout properties (`width`, `height`, `top`, `left`, `margin`); restrict motion to compositor `transform` and `opacity` with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`150–240ms`), always gated by `@media (prefers-reduced-motion: reduce)`.
- **Always** wrap `:hover` rules in `@media (hover: hover) and (pointer: fine)` and enforce `min-width: 0` on flex/grid text children and `minmax(0, 1fr)` on grid columns.
- **Always** preserve verified Upwork client quotes character-for-character and keep copy direct, plain, and free of AI buzzwords.

---

## 8. Responsive Behavior

- **Breakpoints:** `1440px` (max desktop) -> `1060px` (pricing/work tablet) -> `900px` (editorial splits stack cleanly) -> `767px` (mobile rhythm, `44×44px` footer links) -> `480px` / `390px` / `320px` (compact header with icon-only theme toggle, single-row controls, zero overflow).
- **Mobile Nav Drawer:** Drops cleanly from `.site-header`, `overscroll-behavior: contain`, `>= 44px` tap height on every link.
- **Touch Targets:** Every mobile interactive control (`button`, `a`, `summary`, `input`) meets `>= 44×44px` hit target rules.

---

## 9. Agent Prompt Guide

- **Quick Token Summary:** Warm Ivory `#FAF9F5` / Warm Bone `#EFECE4` / Charcoal Anchor `#151515` (Dark Mode `#141413` / `#1C1B19`); Ink `#151515`, Body `#32302D`, Muted `#5F5B55`; Terracotta `#B44C2E`; `Source Serif 4` + `Source Sans 3` + `JetBrains Mono` (`tabular-nums`); `8px` cards / `6px` buttons / `1px` hairlines; `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- **Prompt Template:** *"Build new `noelayala.dev` sections using only semantic tokens from `tokens.css` (`--bg-*`, `--text-*`, `--accent-*`, `--border-*`). Use `Source Serif 4` for headings, `Source Sans 3` (`max 65ch`) for body copy, `JetBrains Mono` (`tabular-nums`) for figures, `1px` hairlines instead of drop shadows/blur, `@media (hover: hover)` for hover states, and compositor-only `--ease-out` transitions."*
