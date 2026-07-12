#!/usr/bin/env bash
set -euo pipefail

# run_type_check.sh
# Usage: ./scripts/run_type_check.sh
# Installs dependencies (npm ci) and runs a TypeScript type-check (npx tsc --noEmit)

if ! command -v node >/dev/null 2>&1; then
  echo "Error: node is not installed. Install Node (https://nodejs.org/) or use Homebrew/nvm as preferred." >&2
  exit 2
fi

echo "Node: $(node --version)"
echo "npm: $(npm --version)"

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f package-lock.json ] || [ -f pnpm-lock.yaml ] || [ -f yarn.lock ]; then
  echo "Installing project dependencies (this may take a while)..."
  npm ci
else
  echo "No lockfile found — running 'npm install' instead."
  npm install
fi

# Run the TypeScript CLI check using the workspace TypeScript if available.
# If workspace TypeScript isn't installed, npx will try to fetch and run it.
echo "Running TypeScript check (npx tsc --noEmit)..."
npx tsc --noEmit

echo "Type check finished (exit code $?)."
