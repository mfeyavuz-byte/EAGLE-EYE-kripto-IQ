---
name: canli-durum
description: kriptoIQ canlı durum — "çalışıyor mu", "site güncellenmedi", "push ettim" sorularında ÖNCE bunu kullan.
---
1. Yerel: `git status -sb` (push bekleyen commit var mı) · `grep -m1 CACHE docs/sw.js` (sürüm).
2. Yayın: Pages adresindeki `sw.js` sürümü yerelle aynı mı (`curl -s <pages>/sw.js | grep -m1 CACHE`). Değilse: push yapılmadı ya da Pages derlemesi sürüyor (1–2 dk).
3. Veri kaynakları: `curl -s -o /dev/null -w "%{http_code}" "https://api.binance.com/api/v3/ping"` · CoinGecko `api.coingecko.com/api/v3/ping`.
4. Kaynak güncel mi: bist-bot `standalone-crypto/index.html` daha yeniyse → `tools/esitle.sh`.
