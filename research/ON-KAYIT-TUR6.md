# Ön Kayıt — 6. Tur: Farklı Kazanç Kaynakları (2026-12-21, sonuç görülmeden yazıldı)
**Kapsam:** yalnız ölçüm. Veri: 5. turun vadeli mum + funding önbelleği ve 1. turun spot günlük önbelleği; son 2026-12-20. Bölme: kronolojik %60 öğren / %40 test (2020-01 →).

## A — Güçlü Al, Zayıf Sat (6 deneme)
- Pazartesi 00:00 UTC'de yenilenir. Evren: 30 günlük ort. vadeli hacim ≥ 10 Mn$, ≥ 120 gün geçmiş, en az 20 coin.
- Sıralama: son 7 / 28 / 90 günlük getiri (yalnız kapanmış mumlar). En güçlü %20 uzun, en zayıf %20 kısa, eşit ağırlık.
- UK: sermayenin yarısı uzun, yarısı kısa. U: yalnız uzun, tam sermaye.
- Giriş günün açılışı. Maliyet: değişen ağırlığın %0,10'u. Gerçek funding düşülür. Sözleşme kapanırsa son fiyatla çıkılır.

## B — Funding Geliri (3 deneme)
- Spot al + aynı miktarda vadeli kısa; haftalık yenilenir. Sermaye = 1 birim spot + 0,5 birim teminat (getiri 1,5'e bölünür).
- B1: son 7 günlük funding'i yıllık ≥ %10 olan en yüksek 10 coin, her biri 1/10; dolmayan pay nakit (getirisi 0). B2: aynısı ≥ %20. B3: yalnız BTC + ETH, son 7 günlük funding > 0 iken.
- Maliyet: bacak çifti başına, yön başına %0,25 (spot %0,15 + vadeli %0,10).

## C — BTC ve ETH'de Sade Trend (6 deneme)
- Yarı yarıya BTC / ETH. Günlük kapanışta karar, ertesi açılışta işlem; vadeli getirisi + funding, maliyet %0,10 × ağırlık değişimi.
- Kural: kapanış > SMA100 · kapanış > SMA200 · 28 ve 90 günlük getirinin ikisi de > 0 (kısa için ikisi de < 0, karışıksa nakit).
- UN: uzun ya da nakit. UK: uzun ya da kısa.

## A–C Geçme Şartı
Haftalık getiriler üzerinden: test Sharpe ≥ 1 · öğrenme ort. > 0 · üç dönem > 0 · test en büyük düşüş ≤ %35 · BH %10. Ayrıca B için test yıllık getiri ≥ %5 (stabil koin getirisinin üstü); C için test Sharpe > BTC/ETH'yi elde tutma. p: 4 haftalık blok bootstrap (ort. ≤ 0).

## D — Limit Emirle Giriş (30 deneme)
- 5. turdaki 10 kurulum × 3 zaman dilimi, HEDEF çıkışı. Sinyal kapanışından 0,25 ATR daha iyi fiyata limit, yalnız sonraki mumda geçerli. Dolmuş sayılması için fiyatın limiti %0,02 geçmesi gerekir; dolmayan işlem yoktur (oran raporlanır).
- Dolum mumunda hedef sayılmaz, stop sayılır (kötümser). Maliyet: giriş ve hedef %0,02'şer; stop/süre çıkışı %0,10. Funding gerçek. Tasfiye 5. turdaki gibi.
- Geçme: 5. tur A şartları (test ≥ 30, ≥ +%0,5, kazanma ≥ %52, öğrenme > 0, üç dönem > 0, BH).

BH, 45 denemenin tamamına birlikte uygulanır.

## Karar
Geçen olursa kâğıt kasada izlenir, canlı sinyal kararı kullanıcının. Geçmezse canlı kural eklenmez.
