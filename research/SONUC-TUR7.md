# 7. Tur Sonucu — Kısa Sinyal, Spot Çıkışı (ön kayıt: ON-KAYIT-TUR7.md · tablo: docs/veri/olcum.json → tur7)
**Karar: 32 denemede geçen yok. Kısa sinyal gelince eldeki coini satmanın, tutmaktan iyi olduğu kanıtlanamadı → uyarılar ℹ️ bilgi kalır.** Koşu GitHub Actions'ta yapıldı.

## A — Sat, Sonra Geri Al
Görece kazanç = evrenin ortalaması − coinin getirisi. Net kazanç altcoinler düştüğü için neredeyse her yerde artı; asıl ölçü görece olandır.

| Deneme | Test kaydı | Net | Görece | Üç dönem (görece) | p |
|---|---|---|---|---|---|
| Günlük Aşağı Trend Dönüşü, 30 gün | 378 | +%4,55 | +%1,65 | hepsi artı | 0,071 |
| 4 saat Dip Kırılımı, 30 gün | 1.751 | +%6,62 | +%0,74 | hepsi artı | 0,028 |
| 4 saat Aşağı Trend Dönüşü, 30 gün | 1.057 | +%9,29 | +%0,78 | orta dönem eksi | 0,049 |
| Günlük Tepe Dönüşü, 30 gün | 849 | +%3,32 | +%3,38 | ilk iki dönem eksi | 0,002 |
- İlk iki satır bütün şartları sağladı, yalnız 32 denemelik düzeltmeyi (BH) geçemedi. Tepe Dönüşü BH'yi geçti ama öğrenme dönemi eksi: yalnız son yıllarda çalışmış.
- 7 günlük sürede görece kazanç hemen her yerde sıfıra yakın.

## B — Açık İşlemden Erken Çıkış
Erken çıkılan işlem çok az (grup başına testte 0–35); sonuç çıkarılamaz.

## C — BTC + ETH Elde Tutma
| Kural | Yıllık (kural / tut) | Sharpe | En büyük düşüş | p |
|---|---|---|---|---|
| Günlük | +%12,9 / +%7,7 | 0,51 / 0,40 | %42 / %68 | 0,56 |
| 4 saat | −%10,9 / −%18,4 | −0,11 / −0,09 | %46 / %68 | 0,49 |
- Düşüşü yaklaşık üçte bir azaltıyor; getiri üstünlüğü şanstan ayırt edilemiyor. 2. turdaki BTC trend filtresiyle aynı tablo.

## Sıradaki
Günlük Aşağı Trend Dönüşü ve 4 saatlik Dip Kırılımı (30 gün) yeni veriyle yeniden sınanacak iki adaydır; aynı veride tekrar denemek kanıt üretmez.
