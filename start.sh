#!/usr/bin/env sh
set -e

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
  echo "Created .env from .env.example (update JWT_SECRET for production)."
fi

if command -v node >/dev/null 2>&1; then
  echo "Starting UpadhiSathi AI server on http://localhost:3000 ..."
  exec node server.js
elif command -v docker >/dev/null 2>&1; then
  echo "Node.js not found; starting with Docker Compose ..."
  exec docker compose up --build
else
  echo "Error: Install Node.js 18+ or Docker to run the backend server."
  exit 1
fi
