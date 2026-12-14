<div align="center">

# KlarGate — 100% BITV 2.0 & DSGVO Consent Studio

**Barrierefreie, rechtssichere Cookie-Consent-Banner ohne Cookie-Bloat.**  
Entwickelt von **Casian Blanaru** ([PixelCoda](mailto:casian@me.com)) · Open Source unter der **MIT-Lizenz**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![BITV 2.0 / WCAG 2.1 AA+](https://img.shields.io/badge/Accessibility-BITV%202.0%20%2F%20WCAG%20AA%2B-10b981.svg)](#barrierefreiheit--compliance)
[![DSGVO & TDDDG](https://img.shields.io/badge/Privacy-DSGVO%20%26%20TDDDG-0f172a.svg)](#barrierefreiheit--compliance)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-f59e0b.svg)](https://firebase.google.com/)

</div>

---

**KlarGate** ist ein modernes, barrierefreies Open-Source-Consent-Studio (Next.js 15 + React 19 + Tailwind CSS v4 + GSAP + Firebase Auth & Cloud Firestore). Du gestaltest, übersetzt, prüfst und exportierst DSGVO-, TDDDG- und **100 % BITV 2.0 / WCAG 2.1 AA+** konforme Cookie-Banner inklusive Echtzeit-Vorschau, Live-Kontrast-Audit und Zero-Dependency Website-Integration (`0 ms` Render-Blocking).

---

## Inhaltsverzeichnis

1. [Screenshots der Applikation](#screenshots-der-applikation)
2. [Kernfunktionen](#kernfunktionen)
3. [Barrierefreiheit & Compliance](#barrierefreiheit--compliance)
4. [Export-Formate & Integration](#export-formate--integration)
5. [Lokale Entwicklung & Deployment](#lokale-entwicklung--deployment)
6. [Projektstruktur](#projektstruktur)
7. [Open Source, Lizenzen & Community](#open-source-lizenzen--community)
8. [Autor & Kontakt](#autor--kontakt)

---

## Screenshots der Applikation

### 1. Editorial Landing Page & Privacy-Shield Hero (`/`)
GSAP-animierte Startseite mit skulpturalem Privacy-Shield, klarem Wertversprechen und Mobile-First-Navigation.

![KlarGate Hero Landing Page](docs/screenshots/hero-landing.jpg)

---

### 2. Scroll-Interactive Motion Showreel (`#showreel`)
Interaktives 60-FPS-Canvas-Showreel, das **Shadow DOM Kapselung**, **BITV 2.0 Kontrast-Engine**, **0 ms Defer & Consent Mode v2** sowie den **DSGVO Art. 7 Float-Widerruf** visuell in Echtzeit demonstriert.

![KlarGate Motion Showreel](docs/screenshots/showreel-stage.jpg)

---

### 3. Architektur & Compliance (`#architektur`)
Übersicht über Kontrast-Audit, gleichwertige Buttons, Shadow-DOM-Export und Multi-User-Firestore-Synchronisierung.

![KlarGate Architektur & Compliance](docs/screenshots/architecture-compliance.jpg)

---

### 4. Interaktives Banner-Studio (`/studio`)
Live-Editor mit Theme-Presets, Positions-Matrix, Echtzeit-WCAG-Kontrastprüfung, Per-Element-Rückgängig-Buttons (`Rückgängig`), globaler Undo-Historie und Desktop/Mobile-Vorschau.

![KlarGate Banner Studio Desktop](docs/screenshots/banner-studio.jpg)

<details>
<summary>Weitere Studio-Ansicht: Dark-Controls, Color-Matrix & Floating Cookie Button</summary>

<br />

![KlarGate Dark Studio Controls](docs/screenshots/studio-dark-controls.jpg)

</details>

---

## Kernfunktionen

- **Editorial Landing Page (`/`) & Live-Playground**
  - GSAP-Timeline- und ScrollTrigger-Choreografie (`prefers-reduced-motion`-konform) mit schwebender 3-Kapsel-Navigation und mobilem Dropdown-Menü.
  - Interaktiver Live-Playground zum direkten Testen von Themes (`Studio Light`, `Obsidian`, `BITV AAA`), Desktop/Mobil-Vorschau, Sprachen (`DE · EN · FR`) und Floating-Reopen-Button.

- **Banner-Studio (`/studio`) mit Per-Element-Undo**
  - Jedes Eingabefeld, jeder Farb-Picker, jeder Switch und jede Preset-Gruppe besitzt einen eigenen **Rückgängig-Button**, ergänzt durch eine globale Undo-Historie in der Top-Leiste und im mobilen Floating-Dock.
  - **Layouts & Positionen**: Centered Modal, Floating Corner Card, Full-Width Bar (`Center`, `Bottom Left`, `Bottom Right`, `Bottom Center`, `Bottom Bar`, `Top Bar`).
  - **Floating Cookie Button (DSGVO Art. 7 Abs. 3)**: Konfigurierbarer Reopen-Trigger (`Bottom Left` / `Bottom Right`, Stile `Shield`, `Pill`, `Minimal`, individuelles ARIA-Label) direkt im Preview und in jedem Export.
  - **Typografie & Motion**: `DM Sans`, `Plus Jakarta Sans`, `System UI`, `JetBrains Mono`, Schriftgrößen, Eckenradien (`0–24px`), Backdrop-Scrim & Blur sowie konfigurierbare Eingangsanimationen.
  - **Mehrsprachigkeit (`DE · EN · FR`) & Cookie-Inventar**: Vollständige Übersetzungspflege (inklusive automatischer Browsersprachen-Erkennung) und strukturierte Verwaltung deklarierter Cookies.

- **Multi-User Cloud Sync & Lokaler Entwurfsmodus**
  - **Ohne Login**: Sofortiges Arbeiten mit persistenter Speicherung im Browser (`localStorage`).
  - **Mit Konto (`Firebase Auth & Cloud Firestore`)**: Google Sign-In oder E-Mail/Passwort-Anmeldung für mehrere Domains & Banner-Projekte unter `/banners/{bannerId}` mit strengen `firestore.rules`.

---

## Barrierefreiheit & Compliance

- **Live-Kontrastprüfer (BITV 2.0 / WCAG 2.1 AA+)**: Berechnet in Echtzeit die exakten Kontrastverhältnisse für Fließtext (`>= 4.5:1`) und Buttons (`>= 7.0:1 AAA`) inklusive **1-Klick Auto-Fix**.
- **Semantik & Tastaturbedienung**: Skip-Links, Fokus-Trapping im Dialog, `focus-visible`-Indikatoren, `role="dialog"`, `role="tablist"`, `role="switch"` und `aria-live`-Statusmeldungen.
- **TDDDG & DSGVO ohne Dark Patterns**: Gleichwertige Prominenz für *Alle ablehnen* und *Alle akzeptieren* (`equalButtons`), konfigurierbare Einwilligungsdauer und 1-Klick-Widerruf.
- **Google Consent Mode v2**: Automatische Emission von `gtag('consent', 'update', ...)` für `analytics_storage`, `functionality_storage`, `ad_storage`, `ad_user_data` und `ad_personalization`.

---

## Export-Formate & Integration

Im Tab **Export** generiert KlarGate vier produktionsreife Artefakte:

1. **`klargate.js`** — Vollständig autarkes Vanilla-JS-Modul mit Shadow-DOM-Kapselung, Script-Blocker, Floating Reopen Button und `window.KlarGate`-API (`openPreferences()`, `getConsent()`, `hasConsent(cat)`, `resetConsent()`).
2. **`klargate-embed.html`** — Nicht-render-blockierendes `<script defer>`-Snippet für 100 % Lighthouse Performance.
3. **`CookieBanner.tsx`** — Selbstständige React / Next.js Client-Komponente inklusive Floating Reopen Button.
4. **`klargate-config.json`** — Portables JSON-Format zum Sichern, Teilen und Re-Importieren von Banner-Konfigurationen.

### Beispiel: HTML Defer-Einbindung (`0 ms` Render-Block)

```html
<script>
  window.KlarGateConfig = { /* Exportierte Konfiguration */ };
</script>
<script src="/klargate.js" defer></script>

<!-- Tracking-Skript erst nach expliziter Zustimmung aktivieren -->
<script type="text/plain" data-cookiecategory="performance">
  console.log('Analytics erst nach Einwilligung aktiv');
</script>
```

---

## Lokale Entwicklung & Deployment

### Voraussetzungen

- **Node.js 20+** (empfohlen Node.js 22)
- **npm**

### Installation & Start

```bash
git clone <repository-url>
cd klargate
npm install
npm run dev
```

Die Applikation läuft anschließend unter [`http://localhost:3000`](http://localhost:3000).

### Qualitätsprüfung & Produktions-Build

```bash
npm run lint
npm run build
npm start
```

### Firebase-Setup

Die Konfiguration liegt in `firebase-applet-config.json` (inklusive expliziter `firestoreDatabaseId`) und die Sicherheitsregeln in `firestore.rules`:

```bash
firebase deploy --only firestore:rules
```

> **Hinweis zur Anmeldung:** Google Sign-In ist vorkonfiguriert. Wenn du zusätzlich E-Mail/Passwort-Login nutzen möchtest, aktiviere den Provider in der Firebase Console unter **Authentication → Sign-in method → Email/Password**.

---

## Projektstruktur

```text
├── app/
│   ├── components/
│   │   ├── BannerPreview.js      # Live-Vorschau im Host-Website-Mockup + Float-Button
│   │   ├── BrandLogo.tsx         # Geometrisches KlarGate SVG-Logo & Wordmark
│   │   ├── CookieDashboard.js    # Studio-Workspace, Per-Element-Undo, Cloud-Sync & Export
│   │   ├── LandingPage.tsx       # GSAP-animierte Startseite & Live-Playground
│   │   ├── ShowreelStage.tsx     # Scroll-interaktives 60-FPS-Canvas-Showreel
│   │   ├── LoginForm.js          # Login-Ansicht (Google & E-Mail)
│   │   └── RegisterForm.js       # Registrierungs-Ansicht
│   ├── lib/
│   │   ├── bannerService.ts      # Firestore CRUD, Validierung & Standardwerte
│   │   ├── contrast.ts           # WCAG 2.1 / BITV 2.0 Kontrastberechnung & Auto-Fix
│   │   ├── exportGenerator.ts    # Generatoren für klargate.js, HTML, React & JSON
│   │   └── firebase.ts           # Firebase App-, Auth- & Firestore-Initialisierung
│   ├── datenschutz/page.tsx      # DSGVO-Datenschutzerklärung
│   ├── impressum/page.tsx        # Gesetzliche Anbieterkennzeichnung (§ 5 DDG)
│   └── studio/page.tsx           # Banner-Studio Route
├── docs/screenshots/             # Screenshots für Dokumentation & GitHub
├── firestore.rules               # Strenge Firestore-Zugriffsregeln
├── firebase-blueprint.json       # Datenmodell- & Berechtigungs-Blueprint
├── LICENSE                       # MIT-Lizenz
├── THIRD_PARTY_LICENSES.md       # Drittanbieter-Lizenzen & Hinweise
├── CONTRIBUTING.md               # Richtlinien für Beiträge & Pull Requests
├── CODE_OF_CONDUCT.md            # Verhaltenskodex (Contributor Covenant v2.1)
└── SECURITY.md                   # Sicherheitsrichtlinie & Vulnerability Reporting
```

---

## Open Source, Lizenzen & Community

Dieses Projekt wird als Open-Source-Software veröffentlicht und enthält alle zugehörigen Standard-Dokumente:

- **[`LICENSE`](./LICENSE)** — Veröffentlicht unter der **MIT-Lizenz** (`Copyright (c) 2026 Casian Blanaru (PixelCoda)`).
- **[`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md)** — Vollständige Übersicht aller verwendeten Open-Source-Abhängigkeiten und Lizenzen (inkl. Hinweis zur GreenSock-Lizenz für `gsap`).
- **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** — Workflow für Forks, Branches, Pull Requests und Barrierefreiheits-Standards.
- **[`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)** — Contributor Covenant v2.1 für einen respektvollen Umgang in der Community.
- **[`SECURITY.md`](./SECURITY.md)** — Hinweise zur verantwortungsvollen Meldung von Sicherheitslücken.

---

## Autor & Kontakt

Entwickelt von **Casian Blanaru** · PixelCoda  
E-Mail: [`casian@me.com`](mailto:casian@me.com)
