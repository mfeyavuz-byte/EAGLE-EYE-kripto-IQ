# Ön Kayıt — 9. Tur: Risk Sınavı (2026-12-21, sonuç görülmeden yazıldı)
**Soru:** kademeli trend kuralı riski gerçekten azaltıyor mu, yoksa yalnız daha az coin tuttuğu için mi sakin görünüyor?
**Bilinen yanlılık:** kural BTC'de 2. turda görüldü (düşüş %65 → %29). ETH'de bu kural hiç denenmedi, ama iki coin birlikte hareket eder; tam bağımsız kanıt değildir.
**Kural (sabit):** pay = kapanışın üstünde olduğu basit ortalamaların oranı (20, 65, 150, 200 gün) → %0, 25, 50, 75, 100. Dünkü kapanışla karar, bugünün getirisi. Pay değişiminin %0,15'i maliyet.
**Veri:** Binance spot günlük, ilk 200 gün ısınma, son 2026-12-20. Koşu GitHub Actions'ta.
**Karşılaştırma:** aynı ortalama payı hep tutan portföy (maliyetsiz sayılır, kuralın aleyhine).
**Sınama:** pay dizisi getirilere göre dairesel kaydırılır (30 günden n − 30 güne kadar bütün kaydırmalar). Böylece ortalama pay ve işlem sıklığı aynı kalır, yalnız zamanlama bozulur. p = kaydırılmışların, gerçeğinden en az o kadar iyi çıkma oranı.
**Denemeler (6):** BTC, ETH, yarı yarıya BTC + ETH × (en büyük düşüş, Sharpe). BH %10.
**Geçme (düşüş):** BH geçer · en büyük düşüş sabit paylının en çok 2/3'ü · sürenin iki yarısında da sabit paylıdan düşük.
**Geçme (Sharpe):** BH geçer · iki yarıda da sabit paylıdan yüksek.
**Teşhis (deneme sayılmaz):** ortalamalar %20 kısa ve %20 uzun alınınca sonuç (en uzunu ısınma nedeniyle 200 günde kırpılır).
**Sonucun kullanımı:** düşüş geçerse Spot Çekirdek Kasa "✅ riski azaltır, getiri üstünlüğü kanıtlanmadı" diye anılır; geçmezse ℹ️ kalır. Kural değiştirilmez.
