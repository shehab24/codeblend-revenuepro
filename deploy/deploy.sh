#!/usr/bin/env bash
# Update the live site on the VPS: pull master, install, build, restart.
# Run from the app folder:  ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

echo "→ Pulling master"
git fetch origin
git checkout master
git pull --ff-only origin master

echo "→ Installing dependencies"
npm ci

echo "→ Generating Prisma client"
npx prisma generate

echo "→ Building"
npm run build

echo "→ Restarting"
if pm2 describe codeblend >/dev/null 2>&1; then
  pm2 reload codeblend --update-env
else
  pm2 start ecosystem.config.cjs
fi
pm2 save

echo "✓ Deployed $(git rev-parse --short HEAD)"
