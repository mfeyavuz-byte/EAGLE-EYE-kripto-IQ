# Ön Kayıt — 10. Tur: Görülmemiş Veri Sınavı (2026-12-22, sonuç görülmeden yazıldı)
**Soru:** 9. turda Sharpe'ı geçen kademeli trend kuralı, hiç bakmadığımız 2018 öncesinde de tutuyor mu?
**Kural (dondurulmuş, 9. turla aynı):** pay = kapanışın üstünde olduğu 20, 65, 150 ve 200 günlük ortalamaların oranı; dünkü kapanışla karar; pay değişiminin %0,15'i maliyet.
**Asıl veri:** BTC/USD günlük, Bitstamp, 2011-08-18 → 2017-12-31 (ilk 200 gün ısınma). Projede daha önce hiç kullanılmadı.
**Bilinen yanlılık:** BTC'nin 2013 ve 2017 yükselişleri herkesçe bilinir ve trend kuralları kısmen bu geçmişten doğdu. Veri proje için yeni, dünya için değil.
**Sınama:** 9. turdaki gibi; aynı ortalama payı hep tutanla kıyas, pay dizisinin bütün dairesel kaydırmaları (30 günden n − 30 güne).
**Denemeler (2):** BTC Sharpe, BTC en büyük düşüş. BH %10.
**Geçme (Sharpe):** BH geçer · iki yarıda da sabit paylıdan yüksek. **Geçme (düşüş):** BH geçer · sabit paylının en çok 2/3'ü · iki yarıda da düşük.
**Teşhis (deneme sayılmaz):** maliyet %0,50 · Bitfinex BTC (2013-04 →) · Bitfinex ETH (2016-03 →, yaklaşık 460 gün; karar için kısa). Tek eksik gün önceki kapanışla doldurulur; ikiden çoksa koşu durur.
**Sonucun kullanımı:** Sharpe geçerse ekranda "görülmemiş 2012–2017 verisinde de tuttu" yazılır; geçmezse "tutmadı" yazılır. Kasa her durumda ℹ️ kalır (düşüş şartı 9. turda geçmedi). Kural değiştirilmez.

**Sapma (2026-12-22, ilk koşu durduktan sonra):** Bitfinex 2016-08-03 … 09 arasında saldırı nedeniyle kapalıydı (7 gün); yalnız Bitfinex teşhislerinde bu 7 gün önceki kapanışla doldurulur. Asıl veri, kural, denemeler ve geçme şartları aynıdır. Bu satır yazılırken 10. turun sonucu yazdırılmamıştı, ama 11. turun teyit satırında aynı BTC döneminin frensiz Sharpe'ı ve düşüşü görülmüştü.
