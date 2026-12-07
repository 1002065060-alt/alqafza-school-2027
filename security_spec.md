# Security Specification — Amal Nazareth Shared School Library

## 1. Data Invariants
- Every document in `/schoolProjects/{projectId}` must have a valid alphanumeric/underscore/hyphen `projectId` matching `data.id`.
- `authorUid` must strictly match `request.auth.uid` on creation and remain immutable on update.
- `createdAt` must equal `request.time` on creation and remain immutable on update.
- `updatedAt` must equal `request.time` on both creation and update.
- No unverified email accounts may create, update, or delete shared school projects (`request.auth.token.email_verified == true`).
- `list` queries are enforced by rule evaluation on `resource.data.isPublic == true || resource.data.authorUid == request.auth.uid`.
- No shadow fields are permitted (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated create in `/schoolProjects/proj_1` -> `PERMISSION_DENIED`
2. Unverified email create (`email_verified: false`) -> `PERMISSION_DENIED`
3. Spoofed `authorUid` (`authorUid != auth.uid`) -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true` or `verified: true`) -> `PERMISSION_DENIED`
5. Client-forged `createdAt` timestamp (`createdAt != request.time`) -> `PERMISSION_DENIED`
6. Invalid `projectId` path poisoning (over 128 chars or special chars) -> `PERMISSION_DENIED`
7. Empty or oversized `title` (> 220 chars) -> `PERMISSION_DENIED`
8. Invalid `primaryTrack` enum (`"unknown_track"`) -> `PERMISSION_DENIED`
9. Invalid `goals` array size (`size != 3`) or non-string element -> `PERMISSION_DENIED`
10. Non-owner update attempt (`auth.uid != existing.authorUid`) -> `PERMISSION_DENIED`
11. Immutable `authorUid` or `createdAt` modification during update -> `PERMISSION_DENIED`
12. Non-owner delete attempt (`auth.uid != existing.authorUid`) -> `PERMISSION_DENIED`
