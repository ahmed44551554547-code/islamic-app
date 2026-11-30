# Security Specification — الموسوعة الإسلامية الشاملة

## 1. Data Invariants
1. A user profile at `/users/{userId}` can only be created by the verified owner (`request.auth.uid == userId`), cannot self-assign `role: 'admin'`, and PII (`email`) is strictly isolated to the owner or verified administrators.
2. Sub-collections `/users/{userId}/bookmarks/{bookmarkId}` and `/users/{userId}/progress/{progressId}` require parent user document existence (`exists(/databases/$(database)/documents/users/$(userId))`) or strict UID ownership (`request.auth.uid == userId`) and immutable `userId`.
3. `/admins/{userId}` can only be read by the user themselves or an existing admin, and can only be written by a verified admin.
4. `/customContent/{contentId}` is publicly readable only when `published == true` (or by an admin for drafts), and writable exclusively by verified administrators.
5. `/contentReports/{reportId}` can be created by signed-in verified users with `status == 'pending'` and `userId == request.auth.uid`, read by the report author or admin, and updated/resolved only by verified administrators.
6. All timestamps (`createdAt`, `updatedAt`) are enforced against `request.time`. All document IDs are validated via `isValidId()`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Self-Admin Escalation**: Creating `/users/attacker` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Role Update Escalation**: Updating `/users/user1` to `{ role: "admin" }` -> `PERMISSION_DENIED`.
3. **Ghost Field Injection**: Creating bookmark with extra `{ isApproved: true }` -> `PERMISSION_DENIED`.
4. **PII Blanket Read**: Non-admin attempting `list` on `/users` -> `PERMISSION_DENIED`.
5. **Cross-User Read**: User A attempting `get` on `/users/userB/bookmarks/b1` -> `PERMISSION_DENIED`.
6. **Spoofed Email Admin**: Unverified email token (`email_verified: false`) matching admin email -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating document with 500-char ID or invalid characters `../admin` -> `PERMISSION_DENIED`.
8. **Value Poisoning**: Updating `customContent` body with non-string or >15000 chars -> `PERMISSION_DENIED`.
9. **Unauthorized CMS Write**: Non-admin creating `/customContent/c1` -> `PERMISSION_DENIED`.
10. **Status Shortcutting**: Regular user creating `/contentReports/r1` with `status: "resolved"` -> `PERMISSION_DENIED`.
11. **Report Tampering**: Regular user updating `/contentReports/r1` status to `"resolved"` -> `PERMISSION_DENIED`.
12. **Client Timestamp Spoofing**: Creating `/contentReports/r1` with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
