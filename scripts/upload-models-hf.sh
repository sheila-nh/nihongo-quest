#!/usr/bin/env bash
# Upload the lite VRM models to a public Hugging Face repo, pre-gzipped (lite/<name>.vrm.gz, ≈4–5 MB each).
# Hugging Face serves files as stored (no Content-Encoding), so the app unpacks them itself (lib/vrmLoad.ts).
#
# Usage: uvx --from huggingface_hub hf auth login           (once; paste a token with "write" access)
#        bash scripts/upload-models-hf.sh <user>/<repo>      (e.g. sheila-nh/nihongo-quest-models)
# Then set NEXT_PUBLIC_MODEL_BASE_URL=https://huggingface.co/datasets/<user>/<repo>/resolve/main
#      and NEXT_PUBLIC_MODEL_GZ=true, and rebuild.
set -euo pipefail

REPO="${1:-}"
if [ -z "$REPO" ]; then
  echo "Usage: bash scripts/upload-models-hf.sh <user>/<repo>" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
SRC="public/models/lite"
if ! ls "$SRC"/*.vrm >/dev/null 2>&1; then
  echo "No models in $SRC. Run: npm run models:lite" >&2
  exit 1
fi

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/lite"
for f in "$SRC"/*.vrm; do
  name="$(basename "$f")"
  gzip -9 -c "$f" > "$STAGE/lite/$name.gz"
  echo "gzip lite/$name  ($(( $(stat -f%z "$f") / 1048576 )) MB → $(( $(stat -f%z "$STAGE/lite/$name.gz") / 1048576 )) MB)"
done

# Creates the (public) dataset repo if it doesn't exist yet, then uploads the folder in one commit
uvx --from huggingface_hub hf upload "$REPO" "$STAGE" . --repo-type dataset --commit-message "Upload lite Sakura models (gzipped)"
echo "Done: https://huggingface.co/datasets/$REPO/tree/main/lite"
echo "Set NEXT_PUBLIC_MODEL_BASE_URL=https://huggingface.co/datasets/$REPO/resolve/main and NEXT_PUBLIC_MODEL_GZ=true"
