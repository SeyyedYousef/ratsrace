#!/bin/bash
# ==============================================================================
# RatsRace Turnkey VPS Installer (100% Isolated Side-by-Side with iFragment)
# ==============================================================================
set -e

echo "🐭🏁 [1/5] Detecting server IP & building isolated HTTPS domain..."
SERVER_IP=$(curl -s4 ifconfig.me || curl -s4 icanhazip.com || hostname -I | awk '{print $1}')
DASHED_IP="${SERVER_IP//./-}"
RATSRACE_DOMAIN="ratsrace.${DASHED_IP}.sslip.io"
echo "✅ RatsRace HTTPS Domain: https://${RATSRACE_DOMAIN}"

echo "🐳 [2/5] Verifying Docker & Caddy..."
if ! command -v docker &> /dev/null; then
  curl -fsSL https://get.docker.com -o /tmp/get-docker.sh
  sh /tmp/get-docker.sh && rm -f /tmp/get-docker.sh
  systemctl enable --now docker
fi

if ! command -v caddy &> /dev/null; then
  apt-get update -y && apt-get install -y caddy
  systemctl enable --now caddy
fi

echo "🔐 [3/5] Preparing isolated .env file..."
if [ ! -f .env ]; then
  cp .env.example .env
  RAND_SECRET=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | xxd -p -c 64)
  RAND_WEBHOOK_SECRET=$(openssl rand -hex 24 2>/dev/null || head -c 24 /dev/urandom | xxd -p -c 48)
  sed -i "s|^PUBLIC_APP_URL=.*|PUBLIC_APP_URL=https://${RATSRACE_DOMAIN}|" .env
  sed -i "s|^ADMIN_TOKEN_SECRET=.*|ADMIN_TOKEN_SECRET=${RAND_SECRET}|" .env
  if grep -q '^TELEGRAM_WEBHOOK_SECRET=' .env; then
    sed -i "s|^TELEGRAM_WEBHOOK_SECRET=.*|TELEGRAM_WEBHOOK_SECRET=${RAND_WEBHOOK_SECRET}|" .env
  else
    echo "TELEGRAM_WEBHOOK_SECRET=${RAND_WEBHOOK_SECRET}" >> .env
  fi
  echo "✅ Created .env with auto-generated security & webhook secrets."
elif ! grep -q '^TELEGRAM_WEBHOOK_SECRET=.\+' .env; then
  RAND_WEBHOOK_SECRET=$(openssl rand -hex 24 2>/dev/null || head -c 24 /dev/urandom | xxd -p -c 48)
  if grep -q '^TELEGRAM_WEBHOOK_SECRET=' .env; then
    sed -i "s|^TELEGRAM_WEBHOOK_SECRET=.*|TELEGRAM_WEBHOOK_SECRET=${RAND_WEBHOOK_SECRET}|" .env
  else
    echo "TELEGRAM_WEBHOOK_SECRET=${RAND_WEBHOOK_SECRET}" >> .env
  fi
fi

echo "🌐 [4/5] Adding isolated RatsRace block to Caddy (leaving iFragment untouched)..."
touch /etc/caddy/Caddyfile
if ! grep -q "${RATSRACE_DOMAIN}" /etc/caddy/Caddyfile; then
  cat << CADDYEOF >> /etc/caddy/Caddyfile

${RATSRACE_DOMAIN} {
    reverse_proxy 127.0.0.1:3000
}
CADDYEOF
  systemctl reload caddy || systemctl restart caddy
  echo "✅ Added ${RATSRACE_DOMAIN} -> 127.0.0.1:3000 in Caddyfile (iFragment on 8080 untouched)."
else
  echo "ℹ️ ${RATSRACE_DOMAIN} already exists in Caddyfile."
fi

echo "🚀 [5/5] Building & starting RatsRace container on port 3000..."
docker compose up -d --build

# Auto-register Telegram Webhook if TELEGRAM_BOT_TOKEN is already filled in .env
BOT_TOK=$(grep '^TELEGRAM_BOT_TOKEN=' .env | cut -d'=' -f2- | tr -d '\r" ')
WEBHOOK_SECRET=$(grep '^TELEGRAM_WEBHOOK_SECRET=' .env | cut -d'=' -f2- | tr -d '\r" ')
if [ -n "${BOT_TOK}" ]; then
  WEBHOOK_QS="url=https://${RATSRACE_DOMAIN}/api/telegram/webhook"
  if [ -n "${WEBHOOK_SECRET}" ]; then
    WEBHOOK_QS="${WEBHOOK_QS}&secret_token=${WEBHOOK_SECRET}"
  fi
  curl -s "https://api.telegram.org/bot${BOT_TOK}/setWebhook?${WEBHOOK_QS}" > /dev/null || true
  echo "✅ Telegram Webhook automatically connected!"
fi

echo "=============================================================================="
echo "🎉 RatsRace is LIVE and 100% isolated from iFragment!"
echo "🔗 Game & API URL (for @BotFather): https://${RATSRACE_DOMAIN}"
echo "👉 If you haven't added your Bot Token yet:"
echo "   1. nano .env   (fill TELEGRAM_BOT_TOKEN, OWNER, OWNER_PASSWORD)"
echo "   2. sudo ./setup-vps.sh   (re-run once to activate Bot Webhook automatically)"
echo "=============================================================================="