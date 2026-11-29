# Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. **Global Default Deny**: Any collection or path not explicitly matched is denied for both `read` and `write`.
2. **Verified Authentication & Bootstrapped Admin**: Standard write operations require `request.auth != null && request.auth.token.email_verified == true`. Admin overrides (`isAdmin()`) check `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified runtime owner email `mryousef1234567@gmail.com` (`request.auth.token.email == 'mryousef1234567@gmail.com' && request.auth.token.email_verified == true`).
3. **UserProfile (`/users/{userId}`)**:
   - `userId` must match `isValidId(userId)` and equal `request.auth.uid` (or `isAdmin()`).
   - `uid` inside the document is immutable and must match `userId`.
   - Users cannot self-unban (`isBanned` can only be modified by `isAdmin()`, and on creation `isBanned` must be `false`).
   - Reads are restricted to the document owner (`request.auth.uid == userId`) or `isAdmin()` (no blanket `isSignedIn()` reads).
4. **HypeSubmission (`/hype_submissions/{submissionId}`)**:
   - `authorUid` must equal `request.auth.uid` on creation and is immutable.
   - Initial `status` on creation must be `'pending'`.
   - Terminal State Locking: Once `existing().status == 'approved'` or `existing().status == 'rejected'`, non-admins cannot update the submission. Only `isAdmin()` can transition `status` to `'approved'` or `'rejected'`.
5. **CommunitySquad (`/communities/{communityId}`)**:
   - `ownerUid` must equal `request.auth.uid` on creation and is immutable.
   - `botIsAdminVerified` and `creatorOwnershipVerified` must both be `true`.

## 2. The "Dirty Dozen" Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Write**: `auth = null` attempting `create` on `/users/u1`.
2. **Unverified Email Spoofing**: `auth = { uid: 'u2', email: 'mryousef1234567@gmail.com', email_verified: false }` attempting admin read/write.
3. **Identity Spoofing on UserProfile**: `auth.uid = 'u1'` creating `/users/u2` or setting `uid: 'u2'`.
4. **Shadow Field Injection**: Sending extra key `isSuperAdmin: true` to `/users/u1`.
5. **Privilege Escalation (`isBanned` tamper)**: User `u1` updating `isBanned: false` when `existing().isBanned == true`.
6. **ID Poisoning (2KB junk ID)**: Document ID exceeding 128 chars or containing invalid characters.
7. **Value Poisoning on String**: `username` string exceeding 64 characters.
8. **Hype Self-Approval**: User creating `/hype_submissions/s1` with `status: 'approved'`.
9. **Terminal State Bypass**: User updating `/hype_submissions/s1` after `status` is already `'approved'`.
10. **Blanket User List Scraping**: Non-admin user querying `/users` where `resource.data.uid != request.auth.uid`.
11. **Unverified Bot Admin Community Creation**: Creating `/communities/c1` with `botIsAdminVerified: false`.
12. **Immutable Owner Tamper**: Updating `ownerUid` on `/communities/c1` to another user.
