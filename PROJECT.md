# EAGLE EYE: kriptoIQ — proje notu
- Ne: Binance spot kripto için canlı sinyal + karar motoru (tarayıcıda çalışır, sunucu yok). Önceden abd-bot deposunda `panel/kripto/` (commit 14fa427, 2026-12-06) — 2026-12-06'da bu depoya taşındı.
- Yayın: `docs/` → GitHub Pages (Settings → Pages → Deploy from branch → main /docs). Servis çalışanı `docs/sw.js` (CACHE `kriptoiq-vN`, yayinla.sh artırır).
- Çekirdek (2026-12-20): `docs/core/gosterge.mjs` · `veri.mjs` (Binance REST + WebSocket) · `motor.mjs` (kurulum, plan, çıkış, rejim). Test `npm test` · canlı tarama `node tools/canli.mjs` · ölçüm `node research/olc.mjs` (ön kayıt + `research/sonuc/`).
- Eski ekran: `docs/index.html` bist-bot derlemesi; kaynağı silindi, yeni ekran gelene kadar durur (YOL-HARITASI.md adım 3).
- Veri: Binance (`api.binance.com` klines, 24s), CoinGecko (piyasa değeri listesi), RSS haber (BBC, NYT, AA) CORS vekilleriyle; Yahoo yedek.
- Eski motor (index.html, derlenmiş; göstergeleri 2–4 haneye yuvarlar, düşük fiyatlı coinde bozuk): `fetchCryptoKlines` → `enrichData` (RSI, MACD, BB, ATR, OBV, StochRSI, MFI, TSI, AO, Vortex, Keltner, Fib, Heikin-Ashi, ORB, ADX, Supertrend, VWAP) → `getSignals` → `getRiskScore` / `classifyTradeMode` → `backtest`; haber etkisi `analyzeNewsImpact`; yapay zekâ yorumu `aiAnalyze` (anahtar kullanıcıda, yoksa yerel motor).
## Bilinen açık konular
- Trade motoru eğitimi kuralları (ABD'deki 12 kural) kriptoya uyarlanıp önce ölçülecek — bkz. skill trade-motoru-egitimi.
- Sıfır toplam katmanı (spread/kayma, stop avı, funding, kalabalık) — bkz. skill sifir-toplam.
