# 2. Tur Ön Kaydı — 2026-12-20 (sonuç görülmeden yazıldı)
Tek tek sinyal yerine **portföy kuralı** ölçülür. Günlük mum, 2018-01 → 2026-12-20, 1. turla aynı evren (kapananlar dahil; o gün son 30 tam günün ort. hacmi ≥ 10M$, ≥ 60 gün geçmiş). Yalnız spot alım, geri kalan nakit (%0 faiz).
Karar pazar kapanışında, işlem pazartesi açılışında; maliyet alınıp satılan her tutarda %0,15. BTC trend kuralları her gün bakılır. Kapanan coin son kapanıştan çıkar.

| Kod | Kural |
|---|---|
| BTC, EVREN | taban: BTC al-tut · evren eşit ağırlık (haftalık) |
| BTC200 | BTC > SMA200 → BTC, değilse nakit |
| BTCKADEME | BTC payı = üstünde olduğu ortalama oranı (SMA 20, 65, 150, 200) |
| MOM30, MOM90, RS | 30 gün / 90 gün getirisi ya da göreli güç puanı en yüksek 10 coin, eşit ağırlık |
| MOM30F, MOM90F, RSF | aynısı, yalnız BTC > SMA200 iken |
| MOM90FV | MOM90F, ağırlık 1/oynaklık (30 gün) |
| MOM90FF | MOM90F, 7 günlük ort. funding ≥ %0,03 olanlar elenir (vadelisi yoksa elenmez) |
| DUSUKF | BTC > SMA200 iken 7 günlük ort. funding'i en düşük 10 coin (2020+) |

**✅ GEÇER** (11 kural): test (son %40) Sharpe ≥ BTC + 0,20 · test en derin düşüş ≤ 0,70 × BTC'ninki · test yıllık getiri > 0 · öğrenme Sharpe ≥ BTC · üç dönemin en az ikisinde Sharpe ≥ BTC ve hiçbirinde BTC − 0,30'un altında değil · 4 haftalık blok bootstrap ile Sharpe farkının p'si Benjamini–Hochberg %10'u geçer.

**Ek (ilk koşudan sonra, kural değişmeden):** günlük seride boşluk olan coinlerde (token takası ya da işlem durması; QUICK, BNX, SUN, COCOS, LUNA…) boşluktan sonrası ayrı coin sayıldı. İlk koşuda 1000:1 takaslar %99,9 kayıp gibi görünüyordu. İki koşunun sonucu da `SONUC-TUR2.md` dosyasında.
