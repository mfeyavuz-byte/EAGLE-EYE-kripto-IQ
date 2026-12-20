#!/bin/bash
# Bekleyen mühür satırlarını "muhur" dalına EKLER (zorla itmez). Yalnız bot/run.mjs çağırır; satırlar stdin'den gelir.
set -e
cd "${MUHUR_DIR:-muhur}"
[ "$(git branch --show-current)" = muhur ] || { echo "muhur dalında değil" >&2; exit 1; }
cat >> muhur.txt
git add muhur.txt
git diff --cached --quiet && exit 0
git commit -q -m "🔏 mühür"
git push -q origin HEAD:refs/heads/muhur || { git pull -q --rebase origin muhur && git push -q origin HEAD:refs/heads/muhur; }
