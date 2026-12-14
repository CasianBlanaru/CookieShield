# Mitwirken an KlarGate (Contributing Guidelines)

Vielen Dank für dein Interesse, zu **KlarGate** beizutragen! Beiträge aller Art — Bugfixes, Barrierefreiheits-Verbesserungen (BITV 2.0 / WCAG 2.1), Übersetzungen, Dokumentation oder neue Export-Adapter — sind herzlich willkommen.

---

## Ablauf für Pull Requests

1. **Repository forken** und lokal klonen.
2. **Feature-Branch erstellen**:
   ```bash
   git checkout -b feat/mein-feature
   ```
3. **Abhängigkeiten installieren & Dev-Server starten**:
   ```bash
   npm install
   npm run dev
   ```
4. **Änderungen prüfen** (Build, TypeScript & ESLint müssen fehlerfrei durchlaufen):
   ```bash
   npm run lint
   npm run build
   ```
5. **Commit & Pull Request öffnen** mit klarer Beschreibung der Änderung (inkl. Screenshot bei UI-Änderungen).

---

## Qualitätsstandards

- **Barrierefreiheit (BITV 2.0 / WCAG 2.1 AA+)**: Alle neuen UI-Komponenten müssen per Tastatur bedienbar sein, ausreichende Kontrastverhältnisse (`>= 4.5:1`) einhalten und korrekte ARIA-Attribute tragen.
- **Zero-Dependency Exporte**: Änderungen an `app/lib/exportGenerator.ts` dürfen keine externen Laufzeit-Abhängigkeiten oder CDN-Skripte einführen und müssen im Shadow DOM gekapselt bleiben.
- **Typensicherheit**: Verwende sauberes TypeScript ohne `any`-Leaks und halte ESLint frei von Warnungen und Fehlern.
- **Sicherheit & Datenschutz**: Keine API-Keys, privaten Tokens oder Secrets in Commits einchecken. Änderungen an `firestore.rules` müssen mit `firebase-blueprint.json` und `app/lib/bannerService.ts` synchron bleiben.

---

## Lizenzhinweis

Mit dem Einreichen eines Pull Requests erklärst du dich einverstanden, dass dein Beitrag unter der **MIT-Lizenz** (siehe [`LICENSE`](./LICENSE)) veröffentlicht wird.
