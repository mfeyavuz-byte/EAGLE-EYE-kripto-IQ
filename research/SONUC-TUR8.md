# 8. Tur Sonucu — Sinyal Seçimi (ön kayıt: ON-KAYIT-TUR8.md · tablo: docs/veri/olcum.json → tur8)
**Karar: 33 denemede geçen yok (düzeltme ön kayıttaki 57 üzerinden).** Koşu GitHub Actions'ta, hisse tokenları hariç, son gün 2026-12-20.

## 1 — Röntgen: Girişte Bilgi Var mı?
Sinyalden 10 mum sonra coinin piyasaya göre farkı, test dönemi:

| Kurulum | Günlük | 4 saat | 1 saat |
|---|---|---|---|
| Kırılım | +%1,22 | −%0,40 | −%0,03 |
| Trend | +%3,54 (325 kayıt, öğrenmede −%1,30) | −%0,31 | −%0,12 |
| Geri çekilme | −%0,23 | −%0,15 | +%0,02 |
| Dip | +%0,17 | −%0,01 | +%0,02 |
| Sıkışma | +%0,90 | −%0,09 | −%0,00 |

4 saatte 5 kurulumun hepsi piyasanın gerisinde, 1 saatte fark sıfır. Günlük kırılım her iki dönemde de artı ama kanıt düzeyinde değil (p 0,14).

## 2 — Süzgeç (ağaç modeli, hiç görmediği dönem)
İşlem başına net, puana göre beş dilim (düşük → yüksek):

| Mum | 1 | 2 | 3 | 4 | 5 | Seçilmiş | Hepsi |
|---|---|---|---|---|---|---|---|
| Günlük | −%2,74 | −%2,94 | −%1,63 | +%1,75 | −%0,03 | −%0,49 | −%1,11 |
| 4 saat | −%1,39 | −%1,18 | −%0,67 | +%0,04 | +%0,13 | +%0,15 | −%0,62 |
| 1 saat | −%0,39 | −%0,33 | −%0,39 | −%0,29 | −%0,66 | −%0,65 | −%0,41 |
- Günlük ve 4 saatte kötüyü ayıklıyor, kârlı seçim üretmiyor. 1 saatte ters çalışıyor.
- Doğrusal model hiçbir yerde ayıramadı.
- Alıcı-satıcı akışı katkı vermedi: akışsız model günlükte −%0,30, 4 saatte +%0,29, 1 saatte −%0,71; ilk ikisinde akışlı modelden biraz iyi.

## 3 — Günün En İyisi · 4 — Çıkış · 5 — Teyitli Giriş
- Günde 1–2 seçim: 4 saatte +%0,19 / +%0,24, günlükte −%2,15 / −%1,89, 1 saatte −%1,44 / −%1,03.
- Çıkış: en iyisi günlük kırılımda "10 mum tut, 3 ATR stop": +%1,56, p 0,23, üç dönem de artı; kâr faktörü 1,17 (eşik 1,2). Geçmedi.
- Teyitli giriş 15 denemenin hepsinde eksi.

## Canlıda Ne Yapıldı (hepsi ℹ️ bilgi)
- **Aday Ligi:** model donduruldu, her yeni sinyale puan yazıyor; şart ön kayıttaki gibi (60 ayrı gün).
- **Sonuç görüldükten sonra seçilenler (kanıt sayılmaz):** puanın yalnız günlük ve 4 saatte gösterilmesi, "Uzak dur" sınırının en alt %40 olması, Puan Yarışı kasaları.
- **Puan Yarışı kuralı (yarış başlamadan yazıldı):** A her sinyale, B puanı 40'ın altındakiler dışında her sinyale girer; aynı gün, aynı para. En az 60 gün ve 20 elenen sinyalden sonra bakılır: B'nin getirisi A'dan yüksek ve en büyük düşüşü A'dan düşükse süzgeç ana kasaya önerilir, değilse kaldırılması konuşulur.
- **Giderilen fark (2026-12-21):** canlı piyasa genişliği ve göreli güç artık botun izlediği coinlerden değil, ölçümdeki gibi 30 günlük ort. hacmi ≥ 10 Mn$ olan evrenden hesaplanıyor. Hesap değiştiği için Aday Ligi ve Puan Yarışı aynı gün sıfırdan başlatıldı.
