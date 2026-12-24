#!/usr/bin/env bash
# Dezhban Windows installer — end-to-end build (works on Linux, NO wine needed):
#   1) bundle the game:     ../dezhban -> dist/dezhban.html (esbuild single-file)
#   2) win-unpacked:        electron-builder --win --dir
#                           (afterPack hook patch-icon.js embeds icon + version via resedit)
#   3) NSIS installer:      native makensis (Debian "nsis" package or NSIS_ROOT prefix)
#                           -> release/Dezhban-Setup-<version>.exe
set -euo pipefail
cd "$(dirname "$0")"

# 1) game bundle
( cd ../dezhban && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install && npm run build )
mkdir -p dist
cp ../dezhban/dezhban.html dist/dezhban.html

# 2) win-unpacked
npm install
npx electron-builder --win --dir

# 3) installer
if command -v makensis >/dev/null 2>&1; then
  ( cd nsis && makensis -V2 dezhban.nsi )
else
  NSIS_ROOT="${NSIS_ROOT:-$HOME/nsis-root}"
  export NSISDIR="$NSIS_ROOT/usr/share/nsis"
  ( cd nsis && "$NSIS_ROOT/usr/bin/makensis" -V2 dezhban.nsi )
fi

echo "Installer ready: release/Dezhban-Setup-$(node -p "require('./package.json').version").exe"
