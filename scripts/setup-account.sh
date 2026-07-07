#!/usr/bin/env bash
set -euo pipefail

# ── Parse Server Account Setup Script ────────────────────────
# This script creates a Parse Server account interactively.
# It can also set up initial classes and permissions.
#
# Usage:
#   ./scripts/setup-account.sh
#
# Requires: curl, jq

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }

# ── Load environment ─────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

if [ -f "$PROJECT_DIR/.env" ]; then
  set -a
  source "$PROJECT_DIR/.env"
  set +a
fi

# ── Check dependencies ──────────────────────────────────────
command -v curl >/dev/null 2>&1 || error "curl is required but not installed."
command -v jq   >/dev/null 2>&1 || error "jq is required but not installed."

# ── Gather inputs ────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║           Parse Server Account Setup                    ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

SERVER_URL="${SETUP_SERVER_URL:-http://localhost:1337/parse}"
APP_ID="${SETUP_APP_ID:-${PARSE_APP_ID:-your-app-id}}"
MASTER_KEY="${SETUP_MASTER_KEY:-${PARSE_MASTER_KEY:-your-master-key}}"

read -rp "Parse Server URL [$SERVER_URL]: " input_url
SERVER_URL="${input_url:-$SERVER_URL}"

read -rp "App ID [$APP_ID]: " input_appid
APP_ID="${input_appid:-$APP_ID}"

read -rp "Master Key [$MASTER_KEY]: " input_mk
MASTER_KEY="${input_mk:-$MASTER_KEY}"

echo ""
read -rp "Admin email: " ADMIN_EMAIL
read -rp "Admin username: " ADMIN_USERNAME
read -rsp "Admin password: " ADMIN_PASSWORD
echo ""

if [ -z "$ADMIN_EMAIL" ] || [ -z "$ADMIN_PASSWORD" ]; then
  error "Email and password are required."
fi

# ── Helper function ──────────────────────────────────────────
parse_api() {
  local method="$1"
  local endpoint="$2"
  local data="$3"

  curl -s -X "$method" \
    -H "X-Parse-Application-Id: $APP_ID" \
    -H "X-Parse-Master-Key: $MASTER_KEY" \
    -H "Content-Type: application/json" \
    -d "$data" \
    "$SERVER_URL$endpoint"
}

# ── Create admin user ────────────────────────────────────────
echo ""
info "Creating admin user..."

RESPONSE=$(parse_api POST "/users" "{
  \"username\": \"$ADMIN_USERNAME\",
  \"email\": \"$ADMIN_EMAIL\",
  \"password\": \"$ADMIN_PASSWORD\",
  \"role\": \"admin\"
}")

if echo "$RESPONSE" | jq -e '.objectId' >/dev/null 2>&1; then
  USER_ID=$(echo "$RESPONSE" | jq -r '.objectId')
  info "Admin user created (ID: $USER_ID)"
else
  ERROR=$(echo "$RESPONSE" | jq -r '.error // "Unknown error"')
  if [[ "$ERROR" == *"already exists"* ]] || [[ "$ERROR" == *"unique"* ]]; then
    warn "User already exists, skipping creation."
  else
    error "Failed to create user: $ERROR"
  fi
fi

# ── Create admin role ────────────────────────────────────────
info "Setting up admin role..."

ROLE_RESPONSE=$(parse_api POST "/roles" "{
  \"name\": \"admin\",
  \"ACL\": { \"*\": { \"read\": true } },
  \"users\": {
    \"__op\": \"AddRelation\",
    \"objects\": [{ \"__type\": \"Pointer\", \"className\": \"_User\", \"objectId\": \"$USER_ID\" }]
  }
}")

if echo "$ROLE_RESPONSE" | jq -e '.objectId' >/dev/null 2>&1; then
  info "Admin role created and assigned."
else
  warn "Admin role may already exist or user not found."
fi

# ── Verify connection ────────────────────────────────────────
info "Verifying server connection..."

HEALTH=$(curl -s "$SERVER_URL/health")
if echo "$HEALTH" | jq -e '.status' >/dev/null 2>&1; then
  info "Parse Server is healthy and responding."
else
  warn "Could not verify server health. Check your Parse Server URL."
fi

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                    Setup Complete!                      ║"
echo "╠══════════════════════════════════════════════════════════╣"
echo "║  Server: $SERVER_URL"
echo "║  App ID: $APP_ID"
echo "║  Admin:  $ADMIN_EMAIL"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
