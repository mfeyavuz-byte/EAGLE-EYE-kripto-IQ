#!/bin/bash
# Yalnız GitHub Actions: ölçüm sonucunu main'e yazar.
set -e
git config user.name "kriptoIQ bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add docs/veri/olcum.json
git diff --cached --quiet && { echo "değişiklik yok"; exit 0; }
git commit -q -m "$1"
for i in 1 2 3; do git pull -q --rebase origin main && git push -q origin HEAD:main && exit 0; sleep 5; done
exit 1
