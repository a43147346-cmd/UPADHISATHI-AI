# One-command Windows startup script for UpadhiSathi AI v2.0
$ErrorActionPreference = "Stop"

if (-not (Test-Path ".env") -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example (remember to update JWT_SECRET for production)."
}

if (Get-Command node -ErrorAction SilentlyContinue) {
  Write-Host "Starting UpadhiSathi AI server on http://localhost:3000 ..."
  node server.js
} elseif (Get-Command docker -ErrorAction SilentlyContinue) {
  Write-Host "Node.js not found; starting with Docker Compose ..."
  docker compose up --build
} else {
  Write-Host "Neither Node.js (18+) nor Docker was found in PATH."
  Write-Host "Install Node.js LTS from https://nodejs.org or open index.html directly for offline UI preview."
  exit 1
}
