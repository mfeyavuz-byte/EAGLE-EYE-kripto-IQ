---
name: proje-hafizasi
description: kriptoIQ proje haritası — bir özelliğin nerede olduğunu dosya keşfi yapmadan bulmak için her kod işine başlarken oku.
---
- **Yeni çekirdek** `docs/core/`: `gosterge.mjs` (göstergeler) · `veri.mjs` (`iste` `mumlar` `gecmis` `evren` `spread` `Akis`) · `motor.mjs` (`KURULUMLAR` `hesapla` `uyanlar` `plan` `yurut` `rejim` `tara`). Motor değişikliği burada. Test `test/` · ölçüm `research/olc.mjs` · canlı `tools/canli.mjs` · plan `YOL-HARITASI.md`.
- Site: `docs/app.mjs` (EKRAN / TEK haritası) · `grafik.mjs` · `stil.css`. Bot: `bot/run.mjs`. Defter: `core/defter.mjs`, etiket: `core/etiket.mjs`.
- `arsiv/eski-index.html` (eski ekran): derlenmiş tek sayfa (React UMD + Recharts + lightweight-charts, unpkg). Fonksiyonlar: veri `fetchCryptoKlines` `fetchTopCryptos` `_binanceDirect` `fetchYahooChart` · göstergeler `calcRSI` `calcMACD` `calcBB` `calcATR` `calcOBV` `calcStochRSI` `calcMFI` `calcTSI` `calcAO` `calcVortex` `calcKeltner` `calcFib` `calcHA` `calcORB` `calcADX` `calcSupertrend` `calcVWAP` → `enrichData` · karar `getSignals` `getHigherTrend` `getRiskScore` `classifyTradeMode` · ölçüm `backtest` · haber `fetchNewsRSS` `analyzeNewsImpact` · yapay zekâ `aiAnalyze` `feyAIScanTopPicks` (yerel yedek `feyAILocalAnalysis`) · bildirim `notifySignal` `sendAlertEmail`.
- `docs/sw.js` (CACHE) · `docs/manifest.json` · simgeler (🔒).
- Eski ekranın kaynağı bist-bot'ta silindi; `tools/esitle.sh` çalışmaz.
- Anahat (okumadan önce): `grep -oE "function [A-Za-z0-9_]+" docs/index.html | sort -u`.
