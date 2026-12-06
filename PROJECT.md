# EAGLE EYE: kriptoIQ — proje notu
- Ne: Binance spot kripto için canlı sinyal + karar motoru (tarayıcıda çalışır, sunucu yok). Önceden abd-bot deposunda `panel/kripto/` (commit 14fa427, 2026-12-06) — 2026-12-06'da bu depoya taşındı.
- Yayın: `docs/` → GitHub Pages (Settings → Pages → Deploy from branch → main /docs). Servis çalışanı `docs/sw.js` (CACHE `kriptoiq-vN`, yayinla.sh artırır).
- Kaynak: `~/Desktop/bist-bot` src/ (React) → `standalone-crypto/` derlemesi. Bu depo derlemeyi yayınlar; motor değişikliği bist-bot'ta yapılır, `tools/esitle.sh` ile alınır.
- Veri: Binance (`api.binance.com` klines, 24s), CoinGecko (piyasa değeri listesi), RSS haber (BBC, NYT, AA) CORS vekilleriyle; Yahoo yedek.
- Motor (index.html, derlenmiş): `fetchCryptoKlines` → `enrichData` (RSI, MACD, BB, ATR, OBV, StochRSI, MFI, TSI, AO, Vortex, Keltner, Fib, Heikin-Ashi, ORB, ADX, Supertrend, VWAP) → `getSignals` → `getRiskScore` / `classifyTradeMode` → `backtest`; haber etkisi `analyzeNewsImpact`; yapay zekâ yorumu `aiAnalyze` (anahtar kullanıcıda, yoksa yerel motor).
## Bilinen açık konular
- Trade motoru eğitimi kuralları (ABD'deki 12 kural) kriptoya uyarlanıp önce ölçülecek — bkz. skill trade-motoru-egitimi.
- Sıfır toplam katmanı (spread/kayma, stop avı, funding, kalabalık) — bkz. skill sifir-toplam.
