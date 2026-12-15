# Security Policy

## Supported Versions

The latest `main` branch of **PixelCoda Shield** receives active security updates, dependency patches, and Firestore security-rule hardening.

## Reporting a Vulnerability

If you discover a security issue (e.g., an XSS vector in exported banner snippets, a Firestore rules bypass, or an authentication edge case), please report it responsibly instead of opening a public issue:

- **Contact:** `casian@me.com`
- **Response Time:** Initial acknowledgment within 48 hours

Please include:
1. A concise description of the vulnerability and potential impact.
2. Steps to reproduce or a minimal proof-of-concept.
3. Affected file paths or configuration settings (if known).

## Security Architecture Highlights

- **Shadow DOM Isolation:** Exported runtime scripts (`pixelcoda-shield.js`) render inside an isolated Shadow DOM root without evaluating untrusted HTML strings.
- **Strict Firestore Rules:** `firestore.rules` enforces authenticated, email-verified ownership (`request.auth.uid == resource.data.userId`), strict schema validation, and separation between public profile metadata and private user data.
- **No Tracking Cookies in Studio:** PixelCoda Shield Studio runs locally in `localStorage` without advertising or third-party tracking cookies.
