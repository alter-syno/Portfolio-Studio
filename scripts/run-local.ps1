# Run both Rust Axum server (with Rust cargo-watch auto-reload) and Next.js client locally (Windows PowerShell)
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = Split-Path -Parent $scriptDir
$serverDir = Join-Path $rootDir "server"
$clientDir = Join-Path $rootDir "client"

if (-not (Test-Path (Join-Path $serverDir ".env"))) {
  Write-Error "Missing server/.env. Copy server/.env.example and populate secrets first."
  exit 1
}
if (-not (Test-Path (Join-Path $clientDir ".env"))) {
  Write-Error "Missing client/.env. Copy client/.env.example and populate secrets first."
  exit 1
}

$hasCargoWatch = $null -ne (Get-Command "cargo-watch" -ErrorAction SilentlyContinue)
if (-not $hasCargoWatch) {
  Write-Host "[run-local] Installing Rust cargo-watch (one-time setup for auto-reload)..." -ForegroundColor Yellow
  cargo install cargo-watch --locked
}

Write-Host "[run-local] Starting Rust Axum backend with cargo-watch (http://127.0.0.1:8080)..." -ForegroundColor Cyan
$serverProc = Start-Process -FilePath "cargo" -ArgumentList "watch -w src -w Cargo.toml -x `"run --bin portfolio-server`"" -WorkingDirectory $serverDir -NoNewWindow -PassThru

Write-Host "[run-local] Starting Next.js client (http://localhost:3000)..." -ForegroundColor Green
$clientProc = Start-Process -FilePath "bun" -ArgumentList "run dev" -WorkingDirectory $clientDir -NoNewWindow -PassThru

Write-Host "[run-local] Both services running with live reload. Press Ctrl+C to stop both." -ForegroundColor Yellow

try {
  while (-not $serverProc.HasExited -and -not $clientProc.HasExited) {
    Start-Sleep -Milliseconds 500
  }
}
finally {
  Write-Host "`n[run-local] Stopping server and client..." -ForegroundColor Yellow
  if ($serverProc -and -not $serverProc.HasExited) {
    Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue
  }
  if ($clientProc -and -not $clientProc.HasExited) {
    Stop-Process -Id $clientProc.Id -Force -ErrorAction SilentlyContinue
  }
  Write-Host "[run-local] Cleanly stopped." -ForegroundColor Green
}
