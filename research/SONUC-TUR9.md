# 9. Tur Sonucu — Risk Sınavı (ön kayıt: ON-KAYIT-TUR9.md · tablo: docs/veri/olcum.json → tur9)
**Karar: kuralın zamanlaması işe yarıyor (Sharpe 3/3 geçti), ama düşüşü ön kayıttaki kadar azaltmıyor (düşüş 0/3).** Koşu GitHub Actions'ta, 2018-03-05 → 2026-12-20, 3.212 gün.

| | Ortalama pay | En büyük düşüş: kural / aynı pay / al-tut | Sharpe: kural / aynı pay | p düşüş | p Sharpe |
|---|---|---|---|---|---|
| BTC | %52 | %55 / %50 / %77 | 0,92 / 0,57 | 0,096 | 0,026 |
| ETH | %50 | %55 / %66 / %90 | 0,90 / 0,50 | 0,006 | 0,013 |
| BTC + ETH | %51 | %44 / %57 / %83 | 0,99 / 0,56 | 0,005 | 0,012 |

- Şart, düşüşün aynı payı hep tutanın en çok 2/3'ü olmasıydı. En iyisi BTC + ETH: oran 0,78. BTC'de kuralın düşüşü sabit paydan büyük bile çıktı.
- Al-tut'a göre düşüşün azalmasının büyük kısmı daha az coin tutmaktan geliyor. BTC + ETH'de %83 → %57 pay küçüklüğü, %57 → %44 zamanlama.
- Sharpe farkı iki yarıda da artı. Ortalamalar %20 kısa ya da uzun alınınca Sharpe üstünlüğü sürüyor; BTC'nin düşüş sonucu ise değişken (%45 ↔ %60).

## Sınırlar
- BTC kuralı aynı verinin üzerinde 2. turda görülmüştü; ETH ayrı denendi ama BTC ile birlikte hareket eder. Üç geçiş, üç bağımsız kanıt değildir.
- p değerleri yalnız bu turun 6 denemesine göre düzeltildi; önceki turların denemeleri sayılmadı.
- Sharpe geçişi geleceğin getirisini garanti etmez.

## Uygulama
Ön kayıttaki söz tutuldu: düşüş geçmediği için Spot Çekirdek Kasa ℹ️ kalır, kural değiştirilmez. Canlı sınavı 26 hafta sürer.
