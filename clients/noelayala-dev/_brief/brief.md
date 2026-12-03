# Client Demo Brief (Agency Self-Site Intake — `noelayala.dev`)

This folder follows the standard `_websites/00_demo-sites/clients/<demo-client>/_brief/` intake structure for Noel Ayala's own agency sales site.
All raw brand assets, notes, and the private Google Sheet shortcut inside `clients/noelayala-dev/_brief/` remain private and are excluded from public Cloudflare asset uploads via `.assetsignore` (`*/_brief`, `*/_brief/**`, `clients/*/_brief/**`).

- **Business Name:** Noel Ayala — Small & Medium Business Website Services
- **Target Subfolder Slug:** `clients/noelayala-dev` -> `https://noelayala.dev/clients/noelayala-dev/` (with zero-build static root forwarder at `_websites/00_demo-sites/index.html`)
- **Selected Industry Template:** Custom Agency Landing Page (clean agency header — no `#proposalPreviewBar`)
- **Core Offer & Key Services:**
  - Primary offer / headline hook: *"Your Business Deserves a Website That Works as Hard as You Do."* — Mobile-first, fast-turnaround small & medium business websites without expensive agency fees.
  - **Agency Offer Tiers:**
    1. **Option A (Recommended):** `$497` one-time build + `$49/mo` Monthly Care Plan (hosting, SSL, security, routine maintenance & minor updates).
    2. **Option B (Low-Upfront Subscription):** `$0–$99` setup (domain connection & initial launch) + `$79–$99/mo` subscription website (cancel anytime).
    3. **Option C (Full Ownership / One-Time):** `$697–$797` one-time build + `$0/mo` to us (client pays own hosting `~$15/mo` + optional `$39/mo` care plan).
- **Brand Colors & Theme Preference:** Default Dark Mode (`data-default-theme="dark"`) with Light Mode toggle; deep slate/navy surfaces with crisp blue & emerald accents.
- **Logo Filenames (live in `clients/noelayala-dev/assets/`):** `logo-dark.png`, `logo-light.png`, `favicon.svg`, `favicon.png`, `apple-touch-icon.png`
- **Reference Screenshots & Competitor URLs (placed in `_brief/`):**
  - Live client showcase cards linked from `#work`: `../sj-notary-mobile-notary-service/`, `../many-men-services/`, `../amyfitzpatrick/`
- **Contact Info:**
  - Email: `support@noelayala.dev`
  - Form / Booking Destination: Web3Forms (`support@noelayala.dev`) + Google Calendar Appointment Schedule (`https://calendar.app.google/Q2oPX485GmtjhGrF7`)

## AI Quote & Lead Engine Integration Plan
- **Private Google Sheet Reference:** `AI Quote Engine — noelayala.dev.gsheet` (stored locally in `clients/noelayala-dev/_brief/`; excluded from public Cloudflare deployments via `.assetsignore`).
- **Planned Endpoint (`api.noelayala.dev`):**
  - Dedicated Cloudflare Workers free-tier API subdomain (`https://api.noelayala.dev`) for handling instant website quote calculations, lead capture validation (Turnstile / CORS locked to `noelayala.dev`), and structured lead logging into `AI Quote Engine — noelayala.dev.gsheet`.
  - Keeps `noelayala.dev` 100% zero-build static HTML/CSS/JS while offloading dynamic lead/quote processing to the separate `api.noelayala.dev` Worker endpoint.

## Existing Website Revamp (`_brief/existing-site/`)
- **Existing Website URL:** `https://noelayala.dev/` (migrated into `clients/noelayala-dev/` on `v0.131.0`)
- **Saved Webpage / Screenshot Filenames (placed in `_brief/existing-site/`):** None (maintained directly in repo)
- **Elements / Copy to Keep:** Clean agency header (no `#proposalPreviewBar`), 3-tier rate card, `#work` live client showcase previews, consultation modal, dark/light toggle.
- **Pain Points to Fix:** Root folder previously mixed agency landing files with monorepo config; standardized under `clients/noelayala-dev/` with a lightweight static root forwarder.
- **Detected Primary / Accent Brand Colors:** Dark Slate (`#0b1120`), Primary Blue (`#3b82f6`), Accent Green (`#10b981`).
- **"What We Improved" (Internal Notes):**
  1. Standardized `noelayala.dev` into `clients/noelayala-dev/` with `_brief/` matching every client demo folder.
  2. Added zero-build static forwarder at `_websites/00_demo-sites/index.html` (`<meta refresh>` + `window.location.replace` + fallback link).
  3. Co-located `AI Quote Engine — noelayala.dev.gsheet` privately inside `_brief/` for future `api.noelayala.dev` integration.

## Inspiration References (`_brief/inspiration/`)
- **Inspiration Website URLs:** N/A
- **Saved Inspiration Sites / Screenshots (placed in `_brief/inspiration/`):** Empty (`.gitkeep`)
- **Specific Layout / Visual Elements to Emulate:** Clean agency conversion funnel with live desktop/mobile demo device frames.
