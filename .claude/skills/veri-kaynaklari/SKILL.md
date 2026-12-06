---
name: veri-kaynaklari
description: kriptoIQ veri kaynakları ve sınırları — yeni veri gerekince, "veri yanlış/gecikmeli" sorularında; yeni kaynak eklemeden önce oku.
---
| Veri | Kaynak | Not |
|---|---|---|
| Mumlar | Binance `api/v3/klines` (anahtarsız) | ≤ 1000 mum/istek, ağırlık sınırı; bölge engelinde CORS vekili |
| Coin listesi / piyasa değeri | CoinGecko `coins/markets` | dakikada ~10–30 istek |
| Haber | RSS (BBC, NYT, AA) — corsproxy.io / codetabs vekili | vekil düşerse yedeğe geç |
| Yedek fiyat | Yahoo chart | `range=max` aralığı küçültür → açık aralık ver |
| Korku-açgözlülük | alternative.me | günlük |
Kural: anahtar isteyen kaynak eklenmez (kullanıcı eklemedikçe); her yeni kaynak önce canli-durum ile ölçülür.
