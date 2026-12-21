# Ön Kayıt — 7. Tur: Kısa Sinyal, Spot Çıkışı (2026-12-21, sonuç görülmeden yazıldı)
**Soru:** kısa yön kurulumu gelince eldeki spot coini satmak, tutmaktan iyi mi? Açığa satış yok. Geçen kural gerçek hesapta kullanılabilecek ilk SAT kuralı olur.
**Bilinen yanlılık:** 5. turda (vadeli veri) 4 saatlik TREND_K üç dönemde artıda görüldü; bu tur aynı yılların spot verisidir, tam bağımsız değildir.
**Veri:** Binance spot, hisse tokenları hariç, son 2026-12-20. Evren ve hacim şartı 1. turla aynı (30 günlük ort. hacim ≥ 10 Mn$, ≥ 60 gün geçmiş). Bölme: kronolojik %60 öğren / %40 test. 4 saat 2020→, günlük 2018→. Koşu GitHub Actions'ta.

## A — Sat, Sonra Geri Al (20 deneme)
- 5 kısa kurulum × 4 saat, günlük × 7 ve 30 gün. Sinyal mumundan sonraki açılışta satılır, süre dolunca açılıştan geri alınır. Aynı coinde süre dolmadan gelen sinyal sayılmaz.
- Kazanç = −(coinin o süredeki getirisi) − %0,30 (sat + geri al).
- **Görece kazanç** = evrenin aynı süredeki eşit ağırlıklı ortalama getirisi − coinin getirisi. Altcoinler düşerken her satış kârlı görünür; bu ölçü sinyalin kendi bilgisini ayırır.
- p: görece kazanç üzerinden (30 günlükte örtüşme yüzünden küme = hafta yetersiz kalabilir; bu yüzden 30 günlükte dört haftalık küme).

## B — Açık Uzun İşlemden Erken Çıkış (10 deneme)
- 5 uzun kurulum × 2 zaman dilimi, HEDEF çıkışı. İşlem açıkken aynı coinde ve zaman diliminde TREND_K gelirse sonraki açılışta çıkılır. Kazanç = erken çıkışlı net − normal net (yalnız erken çıkılan işlemler).

## C — BTC + ETH Elde Tutma (2 deneme)
- Yarı yarıya BTC ve ETH. Çıkış: Supertrend aşağı ve kapanış < EMA200. Geri giriş: Supertrend yukarı. Maliyet yön başına %0,15. Kazanç = kurallı günlük getiri − elde tutma getirisi.

## Geçme Şartı
Test ≥ 30 kayıt · kazanç (A'da hem net hem görece) test ort. ≥ +%0,5 (C'de: Sharpe elde tutmadan yüksek ve en büyük düşüş en az üçte bir düşük) · öğrenme ort. > 0 · üç dönem > 0 · 32 denemede BH %10.
Geçen olursa canlı karar kullanıcının; geçmezse kısa sinyal yalnız ℹ️ bilgi kalır.
