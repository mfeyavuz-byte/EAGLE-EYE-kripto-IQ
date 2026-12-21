#!/bin/bash
# Verilen klasördeki dosyaları "arsiv" dalına EKLER (zorla itmez). veri/ dosyaları bir kez yazılır, değişmez; defter/ dosyaları küçülemez. Yalnız bot/run.mjs çağırır.
set -e
K="$(cd "$1" && pwd)"; U="$(mktemp -d)"; W="$U/arsiv"
trap 'git worktree remove --force "$W" 2>/dev/null || true; rmdir "$U" 2>/dev/null || true' EXIT
set +e; git ls-remote --exit-code origin refs/heads/arsiv > /dev/null; rc=$?; set -e
if [ $rc -eq 0 ]; then git fetch -q --depth=1 origin arsiv; git worktree add -q --detach "$W" FETCH_HEAD
elif [ $rc -eq 2 ]; then git worktree add -q --orphan -b "arsiv-$$" "$W"
else echo "arsiv dalı okunamadı" >&2; exit 1; fi
cd "$K"
find . -type f | while read -r f; do
  if [ -e "$W/$f" ]; then case "$f" in ./veri/*) continue;; esac; [ "$(wc -c < "$f")" -ge "$(wc -c < "$W/$f")" ] || { echo "küçülen dosya atlandı: $f" >&2; continue; }; fi
  mkdir -p "$W/$(dirname "$f")"; cp "$f" "$W/$f"
done
cd "$W"; git add -A; git diff --cached --quiet && exit 0
git commit -q -m "🗄 arşiv"; git push -q origin HEAD:refs/heads/arsiv
