#!/usr/bin/env bash
# Rhubarb Lip Sync (MIT) — turns speech audio into timed mouth shapes (Hanna-Barbera A–H, X) for Sakura's lip-sync.
# Installs the official release into tools/rhubarb (gitignored). Afterwards remove RHUBARB_BIN from .env (or point it here).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=1.14.0
case "$(uname -s)" in
  Darwin) OS=macOS ;;
  Linux) OS=Linux ;;
  *) echo "Unsupported OS: download Rhubarb manually from https://github.com/DanielSWolf/rhubarb-lip-sync/releases"; exit 1 ;;
esac
DEST=tools/rhubarb
if [ -x "$DEST/rhubarb" ]; then echo "Already installed: $DEST/rhubarb"; exit 0; fi
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -L --fail --progress-bar -o "$TMP/rhubarb.zip" \
  "https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v$VERSION/Rhubarb-Lip-Sync-$VERSION-$OS.zip"
unzip -q "$TMP/rhubarb.zip" -d "$TMP/x"
mkdir -p tools
mv "$TMP/x"/Rhubarb-Lip-Sync-* "$DEST"
chmod +x "$DEST/rhubarb"
"$DEST/rhubarb" --version
