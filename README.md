# 🐭🏁 RatsRace — Escape the Rat Race

**RatsRace** is a high-scale Telegram Web3 Mini-App & Institutional Crypto Trading Academy built on the **TON Blockchain**.

## ✨ Core Architecture & Scale Highlights

- **Relational SQLite 3 WAL Engine (`node:sqlite`)**: Zero-compile relational storage with `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, 64 MB page cache, 256 MB memory-mapped I/O, composite B-Tree leaderboard indexes, **200ms write-coalescing batch user sync**, and 3s TTL read-through caches.
- **Horizontal Multi-Core Scaling (`node:cluster`)**: Set `CLUSTER_WORKERS=auto` to utilize all CPU cores with automatic worker supervision and non-blocking libuv `brotliCompress` / `gzip` responses.
- **8-Stage Progressive Bot PV Retention Engine (15 Languages)**: Automatically sends lore-rich, personalized underground vault alerts (`3.5h` full vault, `Day 1`, `Day 2`, `Day 3`, `Day 5`, `Day 7`, `Day 14`, and `Day 30` pre-snapshot warning) directly to inactive players' Telegram Bot DM in their native language, with 1-tap Mini-App launch and inline mute/unmute controls.
- **Zero-Trust Security**:
  - Domain-separated cryptographic HMAC-SHA256 tokens (`user:` vs `admin:`).
  - Telegram WebApp binary `HMAC-SHA256("WebAppData", botToken)` verification (`initData` replay window check).
  - Server-verified Telegram Stars (`XTR`) checkout & idempotent webhook ledger (`/api/telegram/webhook`).
  - Real **TON Connect 2.0** (`@tonconnect/ui-react`) integration, CRC16-XMODEM address checksum validation, Sybil-proof unique wallet binding, and on-chain BOC + TON Center RPC check-in verification (`/api/ton/verify-checkin`).
  - CGNAT-safe sliding-window rate limiting keyed by verified Telegram ID (`tg:<id>`).

## 🚀 Quick Start (Local Development)

```bash
cp .env.example .env
npm install
npm run dev
```

## 🐳 Production Deployment (Docker Compose)

```bash
cp .env.example .env
# Edit .env with TELEGRAM_BOT_TOKEN, OWNER, OWNER_PASSWORD, ADMIN_TOKEN_SECRET
docker compose up -d --build
```

## 🧪 Verification Commands

```bash
npm run lint     # TypeScript strict check
npm test         # Unit, Security & SQLite WAL Engine test suite
npm run build    # Production Vite PWA client + esbuild ESM server bundle
npm start        # Run bundled production server (dist-server/server.mjs)
```
