#!/bin/bash
# bist-bot'taki güncel kripto derlemesini (standalone-crypto) docs/'a alır. Simgeler 🔒 kilitli: yalnız index.html + manifest.json + sw.js gövdesi.
set -e
cd "$(dirname "$0")/.."
S="$HOME/Desktop/bist-bot/standalone-crypto"
[ -f "$S/index.html" ] || { echo "kaynak yok: $S"; exit 1; }
if cmp -s "$S/index.html" docs/index.html; then echo "index.html zaten güncel"; else cp "$S/index.html" docs/index.html; echo "index.html güncellendi"; fi
cmp -s "$S/manifest.json" docs/manifest.json || { cp "$S/manifest.json" docs/manifest.json; echo "manifest.json güncellendi"; }
V=$(grep -m1 -o "kriptoiq-v[0-9]*" docs/sw.js)
cp "$S/sw.js" docs/sw.js && sed -i '' "s/kriptoiq-v[0-9]*/$V/" docs/sw.js
node tools/check.mjs
