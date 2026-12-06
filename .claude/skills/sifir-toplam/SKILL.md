---
name: sifir-toplam
description: kriptoIQ sıfır toplam katmanı — spread / kayma, stop avı, likidasyon kümeleri, funding / kalabalık, balina / haber kovalama, Kelly, sinyal aşınması. Yalnız spot ALIM; önce ölç.
---
Kural fikri SİLMEZ (spread hariç) → "ℹ️ bilgi" + geri sıra. Yeni kural = önce etiket + karne, sonra canlı. ABD karşılığı: abd-bot `options/zerosum.mjs`.
1 Spread: (ask−bid)/orta > %0.3 → fikir yok (doğrudan maliyet) · kayma ölçülür (limit orta fiyat önerisi)
2 Stop avı: stop bariz seviyede (önceki gün tepe/dip, yuvarlak sayı) → 1 ATR öteye
3 Likidasyon / funding: funding aşırı pozitif + açık pozisyon zirvede = kalabalık uzun → ℹ️ (spot alım geç kalmış olabilir)
4 Kalabalık: korku-açgözlülük ≥ 80 → ℹ️ · 5 Haber kovalama: haberden ≤ 30 dk sonra giriş → ℹ️
6 Kelly ¼ (tavan %5) kaynak karnesinden · 7 Aşınma: kaynağın son yarısı ilk yarısının yarısından kötüyse ağırlık ½
8 Açılış/likidite saatleri: UTC 00:00 ve ABD açılışı çevresi oynaklık → etiket
