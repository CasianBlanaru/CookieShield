# Contributing to PixelCoda Shield

Thank you for your interest in contributing to **PixelCoda Shield**! Contributions of all kinds — bug fixes, accessibility improvements (BITV 2.0 / WCAG 2.1), translations (`EN / DE / FR`), documentation updates, and new export adapters — are very welcome.

---

## Pull Request Workflow

1. **Fork the repository** and clone it locally.
2. **Create a feature branch**:
   ```bash
   git checkout -b feat/my-feature
   ```
3. **Install dependencies & start the dev server**:
   ```bash
   npm install
   npm run dev
   ```
4. **Verify your changes** (TypeScript build and ESLint must pass cleanly):
   ```bash
   npm run lint
   npm run build
   ```
5. **Commit & open a Pull Request** with a clear summary of your changes (including screenshots for UI updates).

---

## Quality Standards

- **Accessibility (BITV 2.0 / WCAG 2.1 AA+)**: All new UI components must be fully keyboard-accessible, maintain compliant contrast ratios (`>= 4.5:1`), and use proper ARIA semantics.
- **Zero-Dependency Exports**: Changes to `app/lib/exportGenerator.ts` must not introduce external runtime dependencies or third-party CDN scripts and must remain encapsulated in Shadow DOM.
- **Bilingual Parity (`EN` / `DE`)**: Keep all UI copy synchronized in `app/lib/i18n.ts` with English as the primary default language.
- **Type Safety**: Write strict TypeScript without `any` leaks and keep ESLint free of warnings and errors.
- **Security & Privacy**: Never commit API keys, private tokens, or secrets. Any changes to `firestore.rules` must stay synchronized with `firebase-blueprint.json` and `app/lib/bannerService.ts`.

---

## License

By submitting a pull request, you agree that your contribution will be licensed under the **MIT License** (see [`LICENSE`](./LICENSE)).
