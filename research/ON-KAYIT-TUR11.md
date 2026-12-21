# Ön Kayıt — 11. Tur: Düşüş Freni (2026-12-22, sonuç görülmeden yazıldı)
**Soru:** kademeli trend payına oynaklık freni eklenince en büyük düşüş, aynı ortalama payı hep tutanın 2/3'ünün altına iner mi?
**Fren (tek, ayarsız):** pay × min(1, 0,40 / son 30 günün yıllık oynaklığı). 0,40 yeni seçilmedi; Çekirdek Kasa B'de zaten kullanılan değer. Başka değer denenmez.
**Veri:** 2018-03-05 → 2026-12-20 BTC, ETH, yarı yarıya BTC + ETH (Binance günlük). Bu dönem 9. turda görüldü; o yüzden teyit için ayrıca 2018 öncesi BTC (Bitstamp) istenir.
**Sınama:** 9. turla aynı (sabit pay kıyası, dairesel kaydırma, %0,15 maliyet).
**Denemeler (6):** üç seri × (en büyük düşüş, Sharpe). BH %10.
**Geçme (düşüş):** BH geçer · sabit paylının en çok 2/3'ü · iki yarıda da düşük.
**Uygulama şartı:** BTC + ETH düşüşte geçer ve 2018 öncesi BTC'de frenli kuralın düşüşü sabit paylıdan düşüktür. O zaman ayrı bir kâğıt kasa (Spot Çekirdek B) açılır. Yoksa fren eklenmez ve başka fren denenmez.
**Ayrıca yazılır:** frensiz kuralın aynı ortalama paya küçültülmüş hâli; fren yalnız payı küçülterek mi iyi görünüyor sorusu için.
