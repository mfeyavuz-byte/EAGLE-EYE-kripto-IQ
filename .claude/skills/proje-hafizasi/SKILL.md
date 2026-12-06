---
name: proje-hafizasi
description: kriptoIQ proje haritası — bir özelliğin nerede olduğunu dosya keşfi yapmadan bulmak için her kod işine başlarken oku.
---
- `docs/index.html`: derlenmiş tek sayfa (React UMD + Recharts + lightweight-charts, unpkg). Fonksiyonlar: veri `fetchCryptoKlines` `fetchTopCryptos` `_binanceDirect` `fetchYahooChart` · göstergeler `calcRSI` `calcMACD` `calcBB` `calcATR` `calcOBV` `calcStochRSI` `calcMFI` `calcTSI` `calcAO` `calcVortex` `calcKeltner` `calcFib` `calcHA` `calcORB` `calcADX` `calcSupertrend` `calcVWAP` → `enrichData` · karar `getSignals` `getHigherTrend` `getRiskScore` `classifyTradeMode` · ölçüm `backtest` · haber `fetchNewsRSS` `analyzeNewsImpact` · yapay zekâ `aiAnalyze` `feyAIScanTopPicks` (yerel yedek `feyAILocalAnalysis`) · bildirim `notifySignal` `sendAlertEmail`.
- `docs/sw.js` (CACHE) · `docs/manifest.json` · simgeler (🔒).
- Kaynak kod: `~/Desktop/bist-bot/src/` (kripto modu) → `standalone-crypto/`. Motor değişikliği orada; burada yalnız yayın + kripto kuralları.
- Anahat (okumadan önce): `grep -oE "function [A-Za-z0-9_]+" docs/index.html | sort -u`.
