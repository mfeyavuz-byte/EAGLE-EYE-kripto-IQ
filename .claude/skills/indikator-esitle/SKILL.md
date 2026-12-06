---
name: indikator-esitle
description: kriptoIQ indikatörlerini TradingView ile birebir karşılaştırma — "RSI/MACD/Supertrend TradingView'den farklı". Kullanıcıdan tek örnek yeterli.
---
1. Kullanıcıdan: coin + zaman dilimi + tarih/saat + TradingView değeri (ve borsa: Binance).
2. Aynı mumlarla hesapla: RSI = Wilder RMA (14) · MACD = EMA 12/26/9 · ATR = RMA · Supertrend (10, 3) · Heikin-Ashi açılış = önceki (açılış+kapanış)/2.
3. Fark kaynağı genelde: mum kapanış saati (UTC), Wilder ↔ SMA, eksik ilk mumlar (ısınma ≥ 3× periyot). Düzelt → kod-inceleme → yayinla.
