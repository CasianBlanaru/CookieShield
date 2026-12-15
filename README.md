<div align="center">

<img src="public/logo.svg" alt="PixelCoda Shield Logo" width="76" height="76" />

# PixelCoda Shield — 100% BITV 2.0 & GDPR Consent Studio

**Accessible, legally compliant cookie consent banners without cookie bloat.**  
Built by **Casian Blanaru** ([PixelCoda](mailto:casian@me.com)) · Open Source under the **MIT License**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![BITV 2.0 / WCAG 2.1 AA+](https://img.shields.io/badge/Accessibility-BITV%202.0%20%2F%20WCAG%20AA%2B-10b981.svg)](#accessibility--compliance)
[![GDPR & TDDDG](https://img.shields.io/badge/Privacy-GDPR%20%26%20TDDDG-0f172a.svg)](#accessibility--compliance)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-f59e0b.svg)](https://firebase.google.com/)

</div>

---

**PixelCoda Shield** is a modern, accessible open-source consent studio built with Next.js 15, React 19, Tailwind CSS v4, GSAP, and Firebase Auth + Cloud Firestore. Design, localize, audit, and export GDPR, TDDDG, and **100% BITV 2.0 / WCAG 2.1 AA+** compliant cookie banners with live previewing, real-time contrast auditing, a bilingual **EN / DE** workspace interface (defaulting to English), and zero-dependency website exports (`0 ms` render blocking).

> **Backend Repository:** Looking for the dedicated API and backend service? Check out **[CookieShield-Backend](https://github.com/CasianBlanaru/CookieShield-Backend)** (`https://github.com/CasianBlanaru/CookieShield-Backend`), designed to pair with this frontend studio for server-side consent administration and persistence.

---

## Table of Contents

1. [Application Screenshots](#application-screenshots)
2. [Core Features](#core-features)
3. [Accessibility & Compliance](#accessibility--compliance)
4. [Export Formats & Website Integration](#export-formats--website-integration)
5. [Companion Backend (`CookieShield-Backend`)](#companion-backend-cookieshield-backend)
6. [Local Development & Deployment](#local-development--deployment)
7. [Project Structure](#project-structure)
8. [Open Source, Licenses & Community](#open-source-licenses--community)
9. [Author & Contact](#author--contact)

---

## Application Screenshots

### 1. Editorial Landing Page & Privacy-Shield Hero (`/`)
GSAP-choreographed landing page featuring the sculptural PixelCoda Shield emblem, clear engineering value proposition, mobile-first capsule navigation, and an instant **EN / DE** language toggle.

![PixelCoda Shield Hero Landing Page](docs/screenshots/hero-landing.jpg)

---

### 2. Scroll-Interactive Motion Showreel (`#showreel`)
Interactive 60 FPS canvas showreel demonstrating **Shadow DOM Isolation**, the **BITV 2.0 Contrast Engine**, **0 ms Defer & Consent Mode v2**, and the **GDPR Art. 7 Float Revocation** trigger in real time.

![PixelCoda Shield Motion Showreel](docs/screenshots/showreel-stage.jpg)

---

### 3. Architecture & Compliance (`#architecture`)
Overview of live WCAG contrast auditing, equal-weight accept/reject prominence, Shadow DOM script isolation, and multi-user Firestore synchronization.

![PixelCoda Shield Architecture & Compliance](docs/screenshots/architecture-compliance.jpg)

---

### 4. Interactive Banner Studio (`/studio`)
Live editor with curated theme presets, a 6-zone spatial position matrix, real-time contrast telemetry, per-element revert buttons, global undo history, and responsive Desktop/Mobile previewing.

![PixelCoda Shield Banner Studio Desktop](docs/screenshots/banner-studio.jpg)

<details>
<summary>Additional Studio View: Dark Controls, Color Matrix &amp; Floating Cookie Button</summary>

<br />

![PixelCoda Shield Dark Studio Controls](docs/screenshots/studio-dark-controls.jpg)

</details>

---

## Core Features

- **Bilingual Studio & Landing Experience (`EN` Default · `DE` Switch)**
  - English (`en`) serves as the primary default across the landing page, showreel, Banner Studio, authentication flows, legal pages, and error states.
  - Switch cleanly between **English (`EN`)** and **German (`DE`)** from any header bar or navigation menu with instant persistence.

- **Editorial Landing Page (`/`) & Live Playground**
  - GSAP timeline and ScrollTrigger choreography (`prefers-reduced-motion` compliant) with a floating 3-capsule navigation header and mobile drawer.
  - Interactive live playground to preview curated themes (`Studio Light`, `Obsidian`, `BITV AAA`), Desktop/Mobile viewports, banner languages (`EN · DE · FR`), and the floating reopen button.

- **Banner Studio (`/studio`) with Per-Element Undo**
  - Every input, color swatch picker, toggle switch, and preset group includes a dedicated **Reset** button, backed by global undo history in both the top bar and mobile action dock.
  - **Layouts & Positions**: Centered Modal, Floating Corner Card, and Full-Width Bar (`Center`, `Bottom Left`, `Bottom Right`, `Bottom Center`, `Bottom Bar`, `Top Bar`).
  - **Floating Cookie Button (GDPR Art. 7(3))**: Configurable reopen trigger (`Bottom Left` / `Bottom Right`, `Shield`, `Pill`, or `Minimal` styles, custom ARIA label) tested live in the canvas stage and bundled into every export.
  - **Typography & Motion**: `DM Sans`, `Plus Jakarta Sans`, `System UI`, `Georgia`, custom font sizes, corner radius (`0–24px`), backdrop scrim/blur, and configurable entrance animations.
  - **Multi-Language Banners (`EN · DE · FR`) & Cookie Inventory**: Full translation management (including automatic browser language detection) and structured declaration of cookies by category.

- **Multi-User Cloud Sync & Local Draft Mode**
  - **Zero-Login Start**: Work immediately with automatic browser persistence in `localStorage`.
  - **Authenticated Workspace (`Firebase Auth & Cloud Firestore`)**: Sign in via Google Sign-In or Email/Password to manage multiple domains and banner projects under `/banners/{bannerId}` protected by strict `firestore.rules`.

---

## Accessibility & Compliance

- **Live Contrast Auditor (BITV 2.0 / WCAG 2.1 AA+)**: Computes exact luminance contrast ratios in real time for body text (`>= 4.5:1`) and action buttons (`>= 7.0:1 AAA`), featuring a **1-Click Auto-Fix**.
- **Semantic HTML & Keyboard Navigation**: Skip links, focus management inside modal dialogs, visible focus rings, `role="dialog"`, `role="tablist"`, `role="switch"`, and polite `aria-live` status announcements.
- **TDDDG & GDPR Without Dark Patterns**: Equal visual prominence for *Reject All* and *Accept All* (`equalButtons`), configurable consent lifetime, and instant 1-click withdrawal.
- **Google Consent Mode v2**: Automatically dispatches `gtag('consent', 'update', ...)` signals for `analytics_storage`, `functionality_storage`, `ad_storage`, `ad_user_data`, and `ad_personalization`.

---

## Export Formats & Website Integration

From the **Export** tab, PixelCoda Shield generates four production-ready artifacts:

1. **`pixelcoda-shield.js`** — Self-contained Vanilla JS module with Shadow DOM isolation, declarative script blocking, floating reopen trigger, and the `window.PixelCodaShield` API (`openPreferences()`, `getConsent()`, `hasConsent(category)`, `resetConsent()`).
2. **`pixelcoda-shield-embed.html`** — Non-render-blocking `<script defer>` embed snippet built for 100% Lighthouse performance scores.
3. **`CookieBanner.tsx`** — Standalone React / Next.js client component including the floating reopen button.
4. **`pixelcoda-shield-config.json`** — Portable JSON schema for backing up, sharing, and re-importing banner configurations.

### Example: Non-Blocking HTML Defer Embed (`0 ms` Render Block)

```html
<script>
  window.PixelCodaShieldConfig = { /* Exported configuration */ };
</script>
<script src="/pixelcoda-shield.js" defer></script>

<!-- Deferred tracking script activated only after explicit consent -->
<script type="text/plain" data-cookiecategory="performance">
  console.log('Analytics enabled after user consent');
</script>
```

---

## Companion Backend (`CookieShield-Backend`)

PixelCoda Shield runs standalone with **Firebase Auth + Cloud Firestore** and local `localStorage` drafts, and pairs directly with the dedicated Laravel REST API **[CookieShield-Backend](https://github.com/CasianBlanaru/CookieShield-Backend)** (`PHP 8.1+`, `Laravel Sanctum`, `MySQL / PostgreSQL / SQLite`).

- **Backend Repository**: [https://github.com/CasianBlanaru/CookieShield-Backend](https://github.com/CasianBlanaru/CookieShield-Backend)

### What `CookieShield-Backend` Provides

1. **Remote Banner Configuration API (`ConfigController`)**
   - **`GET /api/prod/config.json?apiKey={key}&v={version}`** (and `GET /api/config`): Serves or auto-provisions the JSON banner configuration for a domain (`version`, `consent_type`: `opt-in | opt-out`, `consent_lifetime`, `is_granular_policy`, `google_consent_mode_enabled`, `microsoft_consent_mode_enabled`, `bulk_consent`, `categories`, `scripts`, and localized `translations`).
   - **`POST /api/prod/config`**: Persists updated banner configurations from the PixelCoda Shield Studio directly to the backend by `api_key`.

2. **GDPR Consent Proof & Audit Logging (`ConsentController`)**
   - **`POST /api/prod/consent`** (and `POST /api/consent`): Records verifiable visitor consent decisions (`accept_all`, `deny`, `update`, `withdraw`) along with `visitor_id` (auto-generated `v-<uuid>` if absent), category `preferences`, `config_version`, `visitor_country`, `visitor_region`, `consent_policy`, page `url`, `granular_metadata`, and server `consent_timestamp`.
   - **`GET /api/prod/consent/{visitorId}?apiKey={key}`**: Retrieves the latest stored consent decision for a returning visitor.
   - **`DELETE /api/prod/consent/{visitorId}?apiKey={key}`**: Supports GDPR Art. 17 *Right to Erasure* by deleting all stored consent proof records for a visitor ID.

3. **Geo-Location & Jurisdiction Detection**
   - **`GET /api/location`**: Returns visitor country and region metadata (e.g., `country`, `region`) to apply EU/GDPR consent policies accurately.

4. **Laravel Sanctum Authentication & Cookie Settings**
   - **`POST /api/register`** & **`POST /api/login`**: Issues Sanctum bearer tokens (`auth_token`) for dashboard users.
   - **`GET /api/csrf-token`**: Issues CSRF tokens for stateful sessions.
   - **`GET /api/cookie-settings`** & **`POST /api/cookie-settings`**: Protected by `auth:sanctum` and `stateful.api` middleware for storing and loading account-level banner settings (`bannerMessage`, `categories`, `bannerPosition`, colors, `forcedLang`, `translations`, `fontFamily`, `buttonBorderRadius`, `bannerAnimation`).
   - **`GET /api/test`**: Health check endpoint (`{"message": "API funktioniert!"}`).

5. **Admin Configuration & Audit Endpoints (`/api/admin/*`)**
   - **`GET /api/admin/configs`**, **`GET /api/admin/configs/{id}`**, **`PUT /api/admin/configs/{id}`**, **`DELETE /api/admin/configs/{id}`**: Full CRUD administration for multi-site configurations.
   - **`GET /api/admin/consents`**, **`GET /api/admin/consents/{id}`**, **`GET /api/admin/consents/api-key/{apiKey}`**: Paginated consent audit log inspection across all visitors or filtered by site API key.

### Connecting PixelCoda Shield to `CookieShield-Backend`

- Set `BACKEND_URL` in your environment (`.env.local` or hosting settings) so Next.js automatically proxies all `/api/*` calls via `next.config.mjs` without exposing backend hostnames to client scripts.
- Inside **Studio -> Export -> Backend API Sync**, enable backend sync, enter your site `api_key`, run a live connection check (`/api/test`), push your Studio configuration to `/api/prod/config`, or inspect logged visitor consent decisions—and every exported `pixelcoda-shield.js` or `CookieBanner.tsx` bundle will automatically log `accept_all`, `deny`, `update`, and `withdraw` proof events plus expose `window.PixelCodaShield.eraseBackendConsent()`.

---

## Local Development & Deployment

### Prerequisites

- **Node.js 20+** (Node.js 22 recommended)
- **npm**

### Install & Run Locally

```bash
git clone https://github.com/CasianBlanaru/CookieShield.git
cd CookieShield
npm install
npm run dev
```

Open [`http://localhost:3000`](http://localhost:3000) in your browser.

### Quality Checks & Production Build

```bash
npm run lint
npm run build
npm start
```

### Firebase Setup

Firebase project settings live in `firebase-applet-config.json` (including explicit `firestoreDatabaseId`) and security rules live in `firestore.rules`:

```bash
firebase deploy --only firestore:rules
```

> **Authentication Note:** Google Sign-In works out of the box. To also accept Email/Password logins, enable the **Email/Password** provider in Firebase Console under **Authentication -> Sign-in method**.

---

## Project Structure

```text
├── app/
│   ├── components/
│   │   ├── BannerPreview.js       # Live host-website preview mockup & float trigger
│   │   ├── BrandLogo.tsx          # Geometric PixelCoda Shield SVG emblem & wordmark
│   │   ├── CookieDashboard.js     # Studio workspace, per-element undo, sync & export
│   │   ├── LandingPage.tsx        # GSAP-animated landing page & live playground
│   │   ├── LanguageProvider.tsx   # Global EN/DE state provider & accessible switcher
│   │   ├── LegalPageClient.tsx    # Bilingual Imprint & Privacy Policy view
│   │   ├── ShowreelStage.tsx      # Scroll-interactive 60 FPS canvas showreel
│   │   ├── LoginForm.js           # Sign-in page (Google & Email/Password)
│   │   └── RegisterForm.js        # Account registration view
│   ├── lib/
│   │   ├── bannerService.ts       # Firestore CRUD, validation & English defaults
│   │   ├── contrast.ts            # WCAG 2.1 / BITV 2.0 contrast calculation & Auto-Fix
│   │   ├── exportGenerator.ts     # Generators for pixelcoda-shield.js, HTML, React & JSON
│   │   ├── firebase.ts            # Firebase App, Auth & Firestore initialization
│   │   └── i18n.ts                # Complete English & German UI translation dictionary
│   ├── datenschutz/page.tsx       # GDPR Privacy Policy route
│   ├── impressum/page.tsx         # Statutory Imprint route (§ 5 DDG)
│   └── studio/page.tsx            # Banner Studio route
├── docs/screenshots/              # Application screenshots for documentation
├── public/                        # Vector PixelCoda Shield logos, favicons & PWA manifest
├── firestore.rules                # Strict multi-user Firestore security rules
├── firebase-blueprint.json        # Data model & permission blueprint
├── LICENSE                        # MIT License
├── THIRD_PARTY_LICENSES.md        # Third-party dependency licenses
├── CONTRIBUTING.md                # Contribution guidelines & PR workflow
├── CODE_OF_CONDUCT.md             # Contributor Covenant v2.1
└── SECURITY.md                    # Security architecture & vulnerability reporting
```

---

## Open Source, Licenses & Community

This project is released as open-source software with standard community documentation:

- **[`LICENSE`](./LICENSE)** — Published under the **MIT License** (`Copyright (c) 2026 Casian Blanaru (PixelCoda)`).
- **[`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md)** — Full list of third-party dependencies and licenses (including GreenSock licensing notes for `gsap`).
- **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** — Fork/PR workflow, accessibility standards, and code guidelines.
- **[`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)** — Contributor Covenant v2.1 community standards.
- **[`SECURITY.md`](./SECURITY.md)** — Security model overview and responsible disclosure process.

---

## Author & Contact

Built by **Casian Blanaru** · **PixelCoda**  
Email: [`casian@me.com`](mailto:casian@me.com)  
Backend Companion: [`CasianBlanaru/CookieShield-Backend`](https://github.com/CasianBlanaru/CookieShield-Backend)


## Commercial Use and PixelCoda Services

CookieShield is open source under the MIT License. The license applies to the code in this repository and permits self-hosting and commercial use by anyone, subject to its notice requirements. PixelCoda does not claim exclusive rights over the MIT-licensed code.

PixelCoda may offer separately priced managed hosting, maintenance, backups, monitoring, onboarding, and professional support. These are service directions; they should only be advertised as available after they have been implemented and operationally verified. A paid service does not revoke or restrict the MIT rights granted for this repository.

The companion [CookieShield-Backend](https://github.com/CasianBlanaru/CookieShield-Backend) is also MIT-licensed. The intended product model and production-readiness checklist are documented in [docs/COMMERCIAL-MODEL.md](./docs/COMMERCIAL-MODEL.md).

Before operating a customer-facing service, verify durable storage, tenant isolation, security controls, backup and deletion procedures, data-processing arrangements, and applicable third-party licenses. The project is not a legal certification or a guarantee of compliance for any particular website.
