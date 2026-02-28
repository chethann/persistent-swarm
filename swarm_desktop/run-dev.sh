#!/usr/bin/env bash
# Run swarm_desktop Electron app in dev mode
# Usage: ./run-dev.sh [--skip-install]
#
# Options:
#   --skip-install   Skip npm install even if node_modules is missing

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

SKIP_INSTALL=false
for arg in "$@"; do
  case $arg in
    --skip-install) SKIP_INSTALL=true ;;
  esac
done

# ─── Colour helpers ──────────────────────────────────────────────────────────
GREEN="\033[0;32m"; CYAN="\033[0;36m"; YELLOW="\033[1;33m"; RED="\033[0;31m"; RESET="\033[0m"
info()  { echo -e "${CYAN}▸ $*${RESET}"; }
ok()    { echo -e "${GREEN}✓ $*${RESET}"; }
warn()  { echo -e "${YELLOW}⚠ $*${RESET}"; }
error() { echo -e "${RED}✗ $*${RESET}"; exit 1; }

# ─── Prerequisites check ──────────────────────────────────────────────────────
info "Checking prerequisites..."
command -v node  >/dev/null 2>&1 || error "Node.js is not installed. Install via: brew install node"
command -v npm   >/dev/null 2>&1 || error "npm is not installed. Install via: brew install node"
NODE_VER=$(node -e "process.stdout.write(process.versions.node)")
NPM_VER=$(npm --version)
ok "node $NODE_VER  |  npm $NPM_VER"

# ─── Install / refresh dependencies ──────────────────────────────────────────
if [ "$SKIP_INSTALL" = true ]; then
  warn "Skipping npm install (--skip-install passed)"
else
  if [ ! -d "node_modules" ]; then
    info "node_modules not found — running full npm install..."
    npm install
    ok "npm install complete"
  elif [ "package.json" -nt "node_modules/.package-lock.json" ] 2>/dev/null || \
       [ "package-lock.json" -nt "node_modules/.package-lock.json" ] 2>/dev/null; then
    info "package.json changed — running npm install to sync..."
    npm install
    ok "npm install complete"
  else
    info "node_modules up-to-date — skipping install (pass --skip-install to always skip)"
    ok "Dependencies OK"
  fi
fi

# ─── Verify critical binaries are available after install ────────────────────
for bin in vite electron concurrently wait-on esbuild; do
  if ! npx "$bin" --version >/dev/null 2>&1; then
    warn "$bin not found in node_modules — attempting targeted install..."
    npm install "$bin" --save-dev
  fi
done

# ─── Kill stale processes / free port ────────────────────────────────────────
info "Cleaning up stale processes and port 1420..."
pkill -f "electron dist-electron" 2>/dev/null || true
pkill -f "vite.*1420"              2>/dev/null || true
lsof -ti:1420 | xargs kill -9     2>/dev/null || true
sleep 0.5
ok "Port 1420 free"

# ─── Build Electron main + preload ───────────────────────────────────────────
info "Building Electron main + preload..."
npm run build:electron
ok "Electron build done"

# ─── Launch dev environment ──────────────────────────────────────────────────
info "Starting Vite dev server + Electron (Ctrl-C to stop)..."
npx concurrently -k \
  -n "vite,electron" \
  -c "cyan,green" \
  "npx vite --port 1420" \
  "npx wait-on http://localhost:1420 && VITE_DEV_SERVER_URL=http://localhost:1420 npx electron dist-electron/main.cjs"
