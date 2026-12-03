#!/usr/bin/env bash
# Upload the lite VRM models to a Cloudflare R2 bucket, gzipped (≈4–5 MB per model instead of 10–12 MB).
# R2 serves objects as stored, so each file is compressed here and tagged Content-Encoding: gzip; browsers unpack it.
#
# Usage: npx wrangler login            (once; opens the browser)
#        bash scripts/upload-models.sh <bucket-name>
# Then set NEXT_PUBLIC_MODEL_BASE_URL to the bucket's public URL (see lib/device.ts) and redeploy.
set -euo pipefail

BUCKET="${1:-}"
if [ -z "$BUCKET" ]; then
  echo "Usage: bash scripts/upload-models.sh <bucket-name>" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
SRC="public/models/lite"
if ! ls "$SRC"/*.vrm >/dev/null 2>&1; then
  echo "No models in $SRC. Run: npm run models:lite" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

count=0
for f in "$SRC"/*.vrm; do
  name="$(basename "$f")"
  gzip -9 -c "$f" > "$TMP/$name"
  echo "↑ lite/$name  ($(( $(stat -f%z "$f") / 1048576 )) MB → $(( $(stat -f%z "$TMP/$name") / 1048576 )) MB gzipped)"
  npx --yes wrangler r2 object put "$BUCKET/lite/$name" \
    --file "$TMP/$name" \
    --content-type "model/gltf-binary" \
    --content-encoding "gzip" \
    --cache-control "public, max-age=604800" \
    --remote >/dev/null
  count=$((count + 1))
done
echo "Uploaded $count models to $BUCKET/lite/"
