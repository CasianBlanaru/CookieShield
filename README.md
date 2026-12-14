# CookieShield — 100% BITV 2.0 & DSGVO Consent Studio

**CookieShield** ist ein modernes, barrierefreies Cookie-Consent-Studio (Next.js 15 + Firebase Auth & Cloud Firestore), entwickelt von **Casian Blanaru** (PixelCoda). Mit CookieShield konfigurierst, prüfst und exportierst du DSGVO-, TDDDG- und **100 % BITV 2.0 / WCAG 2.1 AA+** konforme Cookie-Banner inklusive Echtzeit-Vorschau und Zero-Dependency Website-Integration.

---

## Kernfunktionen

- **GSAP-animierte Editorial Landing Page (`/`) & Live-Playground**
  - Kontraststarke Showcase-Startseite mit GSAP-Timeline & ScrollTrigger-Animationen (`prefers-reduced-motion`-konform), skulpturalem Privacy-Shield-Hero und interaktivem Live-Banner-Playground.
  - Direktes Testen von Themes (`Studio Light`, `Obsidian`, `BITV AAA`), Sprachen (`DE · EN · FR`) und des schwebenden Cookie-Widerrufsbuttons direkt auf der Startseite sowie Scroll-FAB zu `/studio`.

- **Mobile-optimiertes Banner-Studio (`/studio`) mit Floating Action Dock**
  - Auf Mobilgeräten nahtloser Wechsel per schwebendem Bottom-Dock zwischen **Editor** und **Live-Vorschau** sowie Schnellzugriff auf **Float-Test**, **Export** und **Speichern**.
  - **Floating Cookie Button (DSGVO Art. 7 Abs. 3)**: Konfigurierbarer Reopen-Button (`Bottom Left` / `Bottom Right`, Stile `Shield Icon`, `Pill + Label`, `Minimal Border`) direkt im Preview und in jedem Export (`cookieshield.js`, `CookieBanner.tsx`).

- **Multi-User Authentifizierung & Cloud-Datenbank (Firebase)**
  - Anmeldung via **Google Sign-In** sowie E-Mail/Passwort-Registrierung und -Login (`Firebase Authentication`).
  - Mehrere Banner-Konfigurationen & Domains pro Benutzerkonto in **Cloud Firestore** (`/banners/{bannerId}`), abgesichert durch gehärtete `firestore.rules` und getrennte PII-Speicherung (`/users/{userId}/private/info`).
  - Lokaler `localStorage`-Entwurfsmodus für sofortiges Arbeiten ohne Anmeldung.

- **Vielseitiger Banner-Builder & Echtzeit-Vorschau**
  - **Layouts**: Centered Modal, Floating Corner Card, Full-Width Bar.
  - **Positionen**: Center, Bottom Left, Bottom Right, Bottom Center, Bottom Bar, Top Bar.
  - **Themes & Typografie**: Studio Light, Obsidian, Swiss Cobalt, BITV AAA High-Contrast sowie eigene Farben, Schriftarten, Schriftgrößen (`12–18px`), Rahmenstile und Eckenradien (`0–24px`).
  - **Preloader & Animationen**: Nicht-blockierender Top-Preloader für optimale Core Web Vitals plus konfigurierbare Banner-Eingangsanimationen (`Fade`, `Slide Up`, `Slide Down`, `Scale Pop`, `Shield Reveal`, `None`) mit Geschwindigkeitswahl und `prefers-reduced-motion`-Unterstützung.
  - **Mehrsprachigkeit**: Deutsche (`DE`), englische (`EN`) und französische (`FR`) Texte mit automatischer Browser-Spracherkennung oder erzwungener Sprache.
  - **Cookie-Inventar & Compliance**: Verwaltung realer Cookies (Name, Anbieter, Kategorie, Speicherdauer, Zweck), gleichwertige Akzeptieren/Ablehnen-Buttons (`equalButtons`) nach TDDDG/DSGVO und **Google Consent Mode v2** (`gtag('consent', ...)`).

- **100 % BITV 2.0 / WCAG 2.1 Barrierefreiheit**
  - **Live-Kontrastprüfer**: Berechnet automatisch das exakte WCAG-Kontrastverhältnis (`4.5:1 AA` / `7.0:1 AAA`) für Text- und Button-Farben mit 1-Klick-**Auto-Fix**.
  - Semantische HTML-Landmarks, Skip-Links, `focus-visible`-Indikatoren, Tastatursteuerung, `role="dialog"`, `role="tablist"`, `role="switch"` und `aria-live`-Statusmeldungen.

- **Best-Practice Website-Export (4 Formate)**
  1. **Standalone JS (`cookieshield.js`)**: Vollständig autarkes Shadow-DOM-Skript ohne externe Abhängigkeiten, inklusive `<script type="text/plain" data-cookiecategory="...">`-Script-Blocker, Floating Reopen Button und `window.CookieShield`-API.
  2. **HTML Defer Tag (`cookieshield-embed.html`)**: Nicht-render-blockierende Einbindung (`<script defer>`) für optimale Lighthouse-Performance.
  3. **React / Next.js Komponente (`CookieBanner.tsx`)**: Direkt kopier- oder herunterladbare Client-Komponente inklusive Floating Reopen Button.
  4. **JSON-Konfiguration (`cookieshield-config.json`)**: Export und Re-Import bestehender Banner-Konfigurationen.

- **SEO, Lighthouse & Rechtstexte**
  - Optimiert für Lighthouse Performance, Accessibility, Best Practices und SEO (`metadataBase`, OpenGraph, Twitter Cards, `Schema.org` JSON-LD, `/robots.txt`, `/sitemap.xml`).
  - Integrierte, barrierefreie Seiten für **Impressum** (`/impressum`) und **Datenschutzerklärung** (`/datenschutz`).

---

## Lokale Entwicklung

### Voraussetzungen

- Node.js 20+ (empfohlen Node.js 22)
- npm

### Installation & Start

```bash
npm install
npm run dev
```

Die Anwendung läuft anschließend unter `http://localhost:3000`.

### Build & Lint

```bash
npm run lint
npm run build
npm start
```

### Firebase-Konfiguration

Die App nutzt `firebase-applet-config.json` im Projektstamm für Firebase Auth und Cloud Firestore (inklusive expliziter `firestoreDatabaseId`) sowie `firestore.rules` für die Zugriffsregeln.

> **Hinweis zur E-Mail/Passwort-Anmeldung:** Google Sign-In ist sofort aktiv. Falls du zusätzlich E-Mail/Passwort-Login in der Firebase Console verwenden möchtest, aktiviere den Provider unter **Firebase Console → Authentication → Sign-in method → Email/Password**.

---

## Autor & Lizenz

Entwickelt von **Casian Blanaru** (PixelCoda)  
Kontakt: `casian@me.com`

Lizenziert unter der MIT-Lizenz.
