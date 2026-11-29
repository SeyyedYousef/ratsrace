# Security Summary

- **Risk Profile:** High-value Telegram Mini App economy, TON wallet airdrop allocation, and Bot Owner administrative panel (`server.ts`, `src/widgets/AdminProjectAuditModal.tsx`, `src/entities/user/model/useGameStore.ts`, `src/widgets/CommunitiesView.tsx`, `.env.example`).
- **Key Findings:**
  1. **Unauthenticated Admin Mutation Endpoints (`server.ts`):** Privileged endpoints (`POST /api/owner/app-config`, `POST /api/owner/users/action`, `POST /api/hype/moderate`, and `POST /api/communities/delete`) previously processed state mutations without verifying the signed admin token issued by `POST /api/owner/verify-password`.
  2. **Backend Level-3 Anti-Spam Enforcement on Community Creation (`server.ts`):** The Level 3 (`Lv.3`) minimum requirement for registering a new Telegram community was enforced in the React UI (`src/widgets/CommunitiesView.tsx`) but could be bypassed by calling `POST /api/communities/sync` directly with a low-level founder account.
  3. **Plaintext Password Example in `.env.example`:** `.env.example` included the literal password value `OWNER_PASSWORD=mta@88` and a legacy client-exposed PIN variable `VITE_OWNER_PANEL_PIN=13792026`.
- **Disposition:**
  - All three findings are **True Positives** and have been **Remediated**.
  - Transitive dependency advisories in `@grpc/grpc-js` (via `firebase`) and `minimatch` (via `eslint` dev tooling) are **Mitigated / Dev-Only** (no untrusted regular expression patterns or raw gRPC servers are exposed to end users).

## PoC Verification

- **Status:** Verified via unit tests (`npx tsx --test src/shared/lib/*.test.ts`) and live HTTP endpoint verification against `http://localhost:3000`.
- **Scenario 1 — Unauthenticated Admin Mutation Rejection:**
  - *Before:* Sending `POST /api/owner/app-config` or `POST /api/owner/users/action` without an `Authorization: Bearer <token>` header or `jr_admin_session` cookie returned `200 OK`.
  - *After:* Sending an unauthenticated `POST` to `/api/owner/app-config`, `/api/owner/users/action`, `/api/hype/moderate`, or `/api/communities/delete` returns `401 Unauthorized` (`ADMIN_AUTH_REQUIRED`). Authenticating via `POST /api/owner/verify-password` issues an HMAC-SHA256 signed token verified by `verifySignedAdminToken`, allowing authorized owner actions to succeed with `200 OK`.
- **Scenario 2 — Level-3 Community Creation Gate:**
  - *Before:* Direct `POST /api/communities/sync` with `founderLevel: 1` succeeded.
  - *After:* Direct `POST /api/communities/sync` with `founderLevel: 1` (or a synced user below Level 3) returns `403 Forbidden` (`MIN_LEVEL_3_REQUIRED`), while Level 3+ founders and authenticated admins succeed.
- **Scenario 3 — TON Wallet Uniqueness & Snapshot Phase Lock:**
  - Verified that `POST /api/wallet/bind` rejects malformed TON addresses (`400 INVALID_TON_ADDRESS`), blocks binding a TON wallet address already registered to another Telegram user (`409 DUPLICATE_WALLET_ADDRESS`), and blocks any wallet modification once `airdropPhase` enters `snapshot` or `claim` (`403 WALLET_LOCKED_IN_SNAPSHOT`).
