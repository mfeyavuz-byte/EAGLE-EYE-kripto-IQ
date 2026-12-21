# 11. Tur Sonucu — Düşüş Freni (ön kayıt: ON-KAYIT-TUR11.md · tablo: docs/veri/olcum.json → tur11)
**Karar: uygulama şartı geçmedi, fren eklenmiyor.** 2018-03-05 → 2026-12-20, 3.212 gün.

| | Ort. pay | Düşüş: frenli / aynı pay (oran) | Frensiz, aynı paya küçültülmüş | Sharpe: frenli / frensiz | Düşüş | Sharpe |
|---|---|---|---|---|---|---|
| BTC | %40 | %41 / %41 (1,01) | %45 | 1,00 / 0,92 | ❌ | ✅ |
| ETH | %30 | %27 / %47 (0,58) | %37 | 1,04 / 0,90 | ✅ | ✅ |
| BTC + ETH | %35 | %31 / %42 (0,75) | %32 | 1,11 / 0,99 | ❌ | ✅ |

- Şart BTC + ETH'de oranın en çok 0,67 olmasıydı; 0,75 çıktı.
- BTC + ETH'de frenin düşüşü (%31), frensiz kuralı aynı paya küçültmekle (%32) neredeyse aynı. Yani fren düşüşü esas olarak daha az coin tutarak azaltıyor.
- Sharpe üç seride de sabit paydan yüksek, frensizden biraz yüksek; ama bu dönem 9. turda görülmüştü, bağımsız kanıt değil.
- 2018 öncesi BTC'de frenli düşüş %30, aynı pay %54. Umut verici, ama şart iki koşulun birlikte sağlanmasıydı.

**Uygulama:** Spot Çekirdek B açılmadı; ön kayıttaki gibi başka fren denenmeyecek. Düşüşü azaltmanın sade yolu daha küçük pay tutmak.
