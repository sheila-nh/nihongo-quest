#!/usr/bin/env bash
# Kotoba-Whisper v2.0 (Japanese-optimised Whisper, Apache-2.0) for whisper.cpp — quantised q5_0, ~540 MB
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p stt-models
OUT=stt-models/ggml-kotoba-whisper-v2.0-q5_0.bin
if [ -f "$OUT" ]; then echo "Already downloaded: $OUT"; exit 0; fi
curl -L --fail --progress-bar -o "$OUT.part" \
  https://huggingface.co/kotoba-tech/kotoba-whisper-v2.0-ggml/resolve/main/ggml-kotoba-whisper-v2.0-q5_0.bin
mv "$OUT.part" "$OUT"
echo "Saved $OUT"
