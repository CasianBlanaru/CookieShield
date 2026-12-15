# PixelCoda Shield Security Specification

## 1. Data Invariants

1. **Banner Ownership**: A `BannerConfig` document in `/banners/{bannerId}` can only be read (`get`, `list`), created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid` matches `ownerId`.
2. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` are immutable after document creation. `createdAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on both creation and update.
3. **PII Isolation**: User emails live exclusively in `/users/{userId}/private/{profileDocId}` and are readable/writable only by the owning user (`request.auth.uid == userId`).
4. **Write-Once Contact Messages**: Visitor inquiries submitted to `/contact_messages/{messageId}` are create-only (`allow read, update, delete: if false`) so no client can list, read, modify, or delete submitted visitor PII.
5. **Strict Payload Boundaries**: Every document enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, string `.size()` limits, and `isValidId(...)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) on path variables.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)

1. Unauthenticated read or write on `/banners/{bannerId}` -> `PERMISSION_DENIED`.
2. Authenticated user with `email_verified == false` attempting to create or update `/banners/{bannerId}` -> `PERMISSION_DENIED`.
3. User B attempting `get` or `update` or `delete` on User A's banner `/banners/banner_a` -> `PERMISSION_DENIED`.
4. Unbounded `list` query on `/banners` without scoping to `ownerId == request.auth.uid` -> `PERMISSION_DENIED`.
5. Creating `/banners/{bannerId}` with `ownerId` spoofed to another UID -> `PERMISSION_DENIED`.
6. Shadow/Ghost field injection on create (`isAdmin: true`, `role: 'admin'`) -> `PERMISSION_DENIED`.
7. Shadow/Ghost field injection on update (`affectedKeys` containing `ownerId`, `createdAt`, or `extraField`) -> `PERMISSION_DENIED`.
8. Client-spoofed `createdAt` or `updatedAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
9. Oversized `name` (> 100 chars) or `domain` (> 253 chars) or `settings` with invalid key structure, oversized `customCss` (> 4000 chars), invalid `consentVersion` (< 1 or > 9999), or > 10 `crossDomainTargets` -> `PERMISSION_DENIED`.
10. Path ID poisoning on `/banners/..bad..id..` or 500-char ID -> `PERMISSION_DENIED`.
11. User B attempting `get` on `/users/userA/private/info` (PII leak) -> `PERMISSION_DENIED`.
12. Any client attempting `get`, `list`, `update`, or `delete` on `/contact_messages/{messageId}` -> `PERMISSION_DENIED`.

