#!/usr/bin/env bash
# Rebuilds both live pages from the source. Run from anywhere:  bash source/build-all.sh
# Edit ONLY source/prototype/kai.src.html. Never edit index.html or look-b/index.html by hand.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 "$ROOT/source/prototype/build.py"
python3 "$ROOT/source/looks/look-b/make.py" >/dev/null
cp "$ROOT/source/prototype/Dojo-Front-Kick-open-in-Chrome.html" "$ROOT/index.html"
cp "$ROOT/source/looks/look-b/index.html" "$ROOT/look-b/index.html"
echo "Built index.html (Look A) and look-b/index.html (Look B)."
