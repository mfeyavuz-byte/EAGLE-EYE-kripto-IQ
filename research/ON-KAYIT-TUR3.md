# Ön Kayıt — 3. Tur: Altcoin Kapısı (2026-12-21, sonuç görülmeden yazıldı)
**Soru:** 1. ve 2. tur test döneminde altcoin evreni eşit ağırlıkla yılda %49 kaybettirdi. Kurulum sinyalleri yalnız "altcoin'e uygun piyasa" anında alınsaydı sonuç pozitife döner miydi?

## Kapı (Sinyal Anında Bilinen Son Günlük Kapanışla)
- **BTC trend payı ≥ %75:** BTC kapanışı, 20, 65, 150 ve 200 günlük basit ortalamalardan en az 3'ünün üstünde.
- **ETH/BTC oranı 50 günlük ortalamasının üstünde.**
- Kapı açık = iki şart birden. BTCUSDT sinyalleri ölçüme girmez (kapı altcoinler için).

## Ölçüm (1. Turla Aynı, Değişen Tek Şey Kapı)
- Kurulumlar: `KURULUMLAR` (motor.mjs), eski sinyal hariç. Çıkışlar: HEDEF ve İZ. Zaman dilimleri: 1d (2018→), 4h (2020→), 1h (2023→).
- Evren, likidite süzgeci (30 gün ort. ≥ 10 Mn$), maliyet (%0,3), ilk %60 öğrenme / son %40 test bölmesi, haftalık kümeli bootstrap p: 1. turla aynı.
- Her (zaman dilimi, kurulum, çıkış) için iki grup: **kapılı** (kapı açıkken) ve **hepsi**.

## Geçme Şartı (Kapılı Grup İçin, Hepsi Birden)
1. Testte en az 30 işlem.
2. Test ortalaması işlem başına ≥ +%0,5 (maliyet sonrası), kazanma oranı ≥ %52.
3. Öğrenme ortalaması > 0 ve üç dönemin üçünde de ortalama > 0.
4. Kapılı test ortalaması > aynı kurulumun kapısız test ortalaması (kapı gerçekten iyileştirmeli).
5. BH %10 (deneme sayısı en az 48 kabul edilir).

## Karar Kuralı
- Geçen olursa: o kurulum + kapı `KANIT` adayı olur; canlıya alma kararı kullanıcının.
- Geçen yoksa ama kapı test ortalamasını çoğu denemede iyileştiriyorsa: kapı sitede "ℹ️ altcoin kapısı" bilgisi olarak gösterilir, sinyal silinmez.
- Hiçbiri: sonuç olduğu gibi yazılır.
