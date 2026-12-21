#!/bin/bash
# Tek komut: sw.js CACHE +1 → kontroller → commit (push kullanıcıda). Kullanım: tools/yayinla.sh "başlık" "not"
set -e
cd "$(dirname "$0")/.."
T="${1:-güncelleme}"; N="${2:-}"
python3 - <<'PY'
import re
p = "docs/sw.js"; s = open(p, encoding="utf-8").read()
m = re.search(r"kriptoiq-v(\d+)", s)
if m: s = s.replace(m.group(0), f"kriptoiq-v{int(m.group(1)) + 1}", 1); open(p, "w", encoding="utf-8").write(s); print("sürüm", f"v{int(m.group(1)) + 1}")
PY
node tools/check.mjs
node --test test/*.test.mjs > /dev/null || { echo "❌ test düştü: npm test"; exit 1; }
# uçtan uca ekran testi (Chrome varsa; atlamak için EKRAN=0): yerel sunucuda her ekran telefon boyutunda açılır
if [ "${EKRAN:-1}" != "0" ] && [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  P=$((8800 + RANDOM % 900)); python3 -m http.server "$P" -d docs >/dev/null 2>&1 & S=$!; sleep 1
  node tools/ekran-testi.mjs "http://localhost:$P/" | tail -1; R=${PIPESTATUS[0]}; kill $S 2>/dev/null
  [ "$R" = "0" ] || { echo "❌ ekran testi düştü: node tools/ekran-testi.mjs"; exit 1; }
fi
git add -A
git commit -q -m "$T" ${N:+-m "$N"} -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git log --oneline -1
git status -sb | head -1
