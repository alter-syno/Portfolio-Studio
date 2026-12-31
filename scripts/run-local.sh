#!/usr/bin/env bash
# Run both Rust Axum server (with Rust cargo-watch auto-reload) and Next.js client locally
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SERVER_DIR="$ROOT_DIR/server"
CLIENT_DIR="$ROOT_DIR/client"

if [[ ! -f "$SERVER_DIR/.env" ]]; then
  echo "Error: Missing server/.env. Copy server/.env.example and populate secrets first." >&2
  exit 1
fi

if [[ ! -f "$CLIENT_DIR/.env" ]]; then
  echo "Error: Missing client/.env. Copy client/.env.example and populate secrets first." >&2
  exit 1
fi

if ! command -v cargo-watch >/dev/null 2>&1; then
  echo "[run-local] Installing Rust cargo-watch (one-time setup for auto-reload)..."
  cargo install cargo-watch --locked
fi

SERVER_PID=""
CLIENT_PID=""

cleanup() {
  echo ""
  echo "[run-local] Stopping server and client..."
  [[ -n "$SERVER_PID" ]] && kill "$SERVER_PID" 2>/dev/null || true
  [[ -n "$CLIENT_PID" ]] && kill "$CLIENT_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  echo "[run-local] Cleanly stopped."
}

trap cleanup INT TERM EXIT

echo "[run-local] Starting Rust Axum backend with cargo-watch (http://127.0.0.1:8080)..."
(cd "$SERVER_DIR" && cargo watch -w src -w Cargo.toml -x "run --bin portfolio-server") &
SERVER_PID=$!

echo "[run-local] Starting Next.js client (http://localhost:3000)..."
(cd "$CLIENT_DIR" && bun run dev) &
CLIENT_PID=$!

echo "[run-local] Both services running with live reload. Press Ctrl+C to stop both."
wait -n "$SERVER_PID" "$CLIENT_PID"
