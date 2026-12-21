# 5. Tur Sonucu — Vadeli Model, Uzun ve Kısa (ön kayıt: ON-KAYIT-TUR5.md · tablo: docs/veri/olcum.json → tur5)
**Karar: 72 denemede geçen yok (60 kurulum + 12 rejim).** Evren: 624 likit USDT vadelisi, kapanmışlar dahil. Kaldıraçlı kasa ℹ️ bilgi olarak çalışır, bildirim göndermez.

## Test Dönemi, HEDEF Çıkışı (nominal, net ortalama / işlem)
| Yön | Günlük | 4 saat | 1 saat |
|---|---|---|---|
| Uzun | −%2,21 (4.830) | −%0,54 (43.258) | −%0,35 (93.745) |
| Kısa | +%0,79 (7.338) | −%0,20 (52.602) | −%0,20 (114.711) |
- Kısalar uzunlardan az kaybetti; günlük kısa artıda ama kanıt değil: en iyi günlük kısa p 0,09, tüm denemelerde en düşük p 0,049 (72 denemede şansla beklenir). Öğrenme dönemi çoğunda eksi.
- Rejime uyan yön (uzun boğada, kısa ayıda) 12 denemenin 12'sinde testte eksi.

## İşlem Başına Risk (kasa simülasyonu, 4h + 1d)
| Risk | 12 aylık en büyük düşüş, %95 (kenarsız) | Ham | Test sonucu |
|---|---|---|---|
| %0,25 | %31 | %50 | −%36 |
| %0,50 | %50 | %67 | −%62 |
| %0,75 | %51 | %68 | −%44 |
| %1 | %58 | %73 | −%69 |
| %1,5 | %63 | %76 | −%76 |
| %2 | %70 | %78 | −%71 |
- Ön kayıttaki %20 düşüş sınırını **hiçbir aday tutturmadı**; kural gereği en küçük aday %0,25 seçildi. Bu değer de sınırın üstünde.

## Kaldıraç Tavanı (%0,25 riskle, test)
| Tavan | Sonuç | En büyük düşüş | Tasfiye |
|---|---|---|---|
| 3x | −%15 | %37 | 33 / 5.042 |
| 5x | −%24 | %39 | 68 / 5.042 |
| 10x | −%36 | %45 | 118 / 5.007 |
| 20x | −%37 | %46 | 123 / 5.007 |
- 3x'in az kaybetmesinin bir nedeni teminat sınırının pozisyonu küçültmesi. 10x üstü fark yaratmıyor: kaldıraç zaten stoptan türüyor.

## Sınırlar
Tasfiye kötümser: çıkış mumunun fitili tasfiyeye değerse stop yok sayılır. API'den tamamen silinmiş sözleşmeler eksik olabilir. Korelasyon ve funding freni simülasyonda yok.
