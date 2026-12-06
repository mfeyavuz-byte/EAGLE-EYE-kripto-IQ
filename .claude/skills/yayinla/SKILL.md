---
name: yayinla
description: kriptoIQ'da bir iş bitince KENDİLİĞİNDEN commit'le — tek komut: servis çalışanı sürümünü artırır, kontrolleri koşar, biri düşerse commit atmaz. Push'u kullanıcı yapar.
---
`tools/yayinla.sh "başlık" "not"` → docs/sw.js CACHE `kriptoiq-vN` +1 · `node tools/check.mjs` · `git add -A` · commit (Co-Authored-By satırıyla).
Sonra kullanıcıya: GitHub Desktop → Push origin. İlk kez: "Publish repository" + Settings → Pages → main /docs.
