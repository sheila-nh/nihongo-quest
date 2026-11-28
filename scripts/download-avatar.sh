#!/usr/bin/env bash
# Downloads pixiv's free VRM 1.0 sample avatar (VRM Public License 1.0: free use, no credit required).
# To use your own character, replace public/models/avatar.vrm with any .vrm (e.g. made in VRoid Studio).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/models
curl -fL -o public/models/avatar.vrm \
  https://raw.githubusercontent.com/pixiv/three-vrm/dev/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm
echo "Saved public/models/avatar.vrm"
