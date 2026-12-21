# Ön Kayıt — 5. Tur: Vadeli Model, Uzun ve Kısa (2026-12-21, sonuç görülmeden yazıldı)
**Kapsam:** yalnız kâğıt hesap. Gerçek emir ve API anahtarı yok.

## Veri
Binance USDT sürekli vadeli mumları ve gerçekleşen funding kayıtları; kapanmış (SETTLING) sözleşmeler dahil. 1d ve 4h: 2020-01 →, 1h: 2023-01 →, son 2026-12-20. Likidite: önceki 30 günün ort. vadeli hacmi ≥ 10 Mn$ ve ≥ 60 gün geçmiş.
Bilinen eksik: listeden tamamen silinmiş sözleşmeler API'de görünmeyebilir (hayatta kalma yanılgısı kısalarda sonucu olduğundan kötü, uzunlarda iyi gösterebilir).

## Kurulumlar
- Uzun: motordaki 5 kurulum, aynen.
- Kısa: aynaları (`docs/core/vadeli.mjs` KURAL_K). Eşikler aynadan gelir: RSI 40 → 60, 30 → 70, Bollinger alt → üst, 55 tepe → 55 dip.
- Çıkış: HEDEF (2 ATR stop, 3 ATR hedef, 20 mum) ve İZ (3 ATR, 100 mum), iki yönde de.

## Maliyet
Nominalin %0,20'si (taker %0,05 + kayma %0,05, iki bacak) + tutulan süredeki gerçek funding. Kaldıraç stoptan türer: tasfiye uzaklığı ≥ 2 × stop, tavan 10x, bakım %1. Çıkışa kadarki en kötü fitil tasfiye fiyatına değerse teminatın tamamı kaybedilir (stoptan önce sayılır; kötümser).

## A — Kurulum Başına (en çok 60 deneme)
Kronolojik %60 öğren / %40 test. **Geçme:** test ≥ 30 işlem, test ort. ≥ +%0,5 (nominal, net), kazanma ≥ %52, öğrenme > 0, üç dönem > 0, haftalık kümeli bootstrap ve BH %10.

## B — Rejime Uyan Yön (12 deneme)
Uzun yalnız BTC 200 günlük ortalamanın üstünde, kısa yalnız altında; kurulumlar birleşik (zaman dilimi × yön × çıkış). Geçme şartı A ile aynı. BH, A + B birlikte (en az 72 deneme) uygulanır.

## C — İşlem Başına Risk ve Tavan
- 4h + 1d, HEDEF, iki yön, kasa frenleriyle (coin başına 1 pozisyon, en çok 15 pozisyon, toplam açık risk ≤ %6, hesap kaldıracı ≤ 5x, teminat ≤ %50, gün −%3, hafta −%8). Korelasyon freni simülasyonda yok.
- Risk adayları: %0,25 · 0,5 · 0,75 · 1 · 1,5 · 2. Yalnız öğrenme dönemi, aylık başlangıçlı 12 aylık pencereler, en büyük düşüşün %95'lik değeri.
- **Seçim kuralı:** işlem sonuçları ortalaması sıfıra çekilerek (kenar yok varsayımı) bu değer ≤ %20 kalan EN BÜYÜK risk. Hiçbiri kalmazsa %0,25. Ham sonuç da yazılır.
- Tavan 3 / 5 / 10 / 20x için tasfiye sayısı ve sonuç raporlanır (bilgi; seçim değil).

## Karar
Geçen olursa kanıt adayı, kararı kullanıcı verir. Geçmezse kaldıraçlı kasa "ℹ️ bilgi" olarak çalışır, bildirim göndermez.
