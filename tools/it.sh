#!/bin/bash
# Bot durumunu "durum" dalına iter: tek commit tutulur (geçmiş şişmez). Yalnız bot/run.mjs çağırır.
set -e
cd "${DURUM_DIR:-durum}"
[ "$(git branch --show-current)" = durum ] || { echo "durum dalında değil" >&2; exit 1; }
git add panel.json
git diff --cached --quiet && exit 0
if git rev-parse -q --verify HEAD > /dev/null; then git commit -q --amend -m "durum"; else git commit -q -m "durum"; fi
git push -q -f origin HEAD:refs/heads/durum
