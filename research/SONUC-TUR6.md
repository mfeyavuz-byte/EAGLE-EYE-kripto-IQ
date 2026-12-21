# 6. Tur Sonucu — Farklı Kazanç Kaynakları (ön kayıt: ON-KAYIT-TUR6.md · tablo: docs/veri/olcum.json → tur6)
**Karar: 45 denemede geçen yok.** En umut vereni BTC + ETH funding geliri; istatistiksel şartları geçti, getiri şartında kaldı.

## A — Güçlü Al, Zayıf Sat
| Deneme | Test yıllık | Sharpe | En büyük düşüş | p |
|---|---|---|---|---|
| Uzun + kısa, 7 gün | −%2,1 | 0,03 | %35 | 0,50 |
| Uzun + kısa, 28 gün | +%11,4 | 0,54 | %22 | 0,16 |
| Uzun + kısa, 90 gün | +%15,9 | 0,64 | %33 | 0,15 |
| Yalnız uzun, 7 / 28 / 90 gün | −%56 / −%45 / −%40 | < 0 | %79–90 | > 0,7 |
- 28 ve 90 günde test artıda ama öğrenme dönemi eksi; kalıcılığı gösterilemedi.

## B — Funding Geliri (spot + vadeli kısa)
| Deneme | Test yıllık | Sharpe | En büyük düşüş | p |
|---|---|---|---|---|
| Yıllık ≥ %10, en yüksek 10 coin | −%12,6 | −2,21 | %31 | 1,00 |
| Yıllık ≥ %20 | −%5,4 | −1,05 | %15 | 0,99 |
| BTC + ETH | **+%3,1** | 4,50 | %1 | < 0,001 |
- BTC + ETH üç dönemde de artıda, BH'yi geçti; ön kayıttaki yıllık ≥ %5 şartını geçemedi. Getiri dönemden döneme azalıyor (haftalık %0,30 → %0,08 → %0,05). Stabil koin getirisi düzeyinde.
- Yüksek funding'li altcoinlerde maliyet ve fiyat farkı kazancı yiyor.
- Ölçülmeyen riskler: borsa riski, sert yükselişte kısa bacağın teminatı.

## C — BTC + ETH Trendi
Testte en iyisi 28 + 90 gün uzun/kısa: yıllık +%8,3, Sharpe 0,40, düşüş %33. Elde tutma: −%23,5, Sharpe −0,24, düşüş %66. Altı deneme de elde tutmadan iyi, hiçbiri Sharpe ≥ 1 şartını sağlamadı.

## D — Limit Emirle Giriş
30 denemenin 0'ı geçti; emirlerin yaklaşık %70'i doldu. 4 saatlikte bazı kısalar +%0,3–0,75'e çıktı ama öğrenme dönemi eksi. 1 saatlikte maliyet öncesi sonuç da sıfıra yakın: sorun yalnız maliyet değil.
