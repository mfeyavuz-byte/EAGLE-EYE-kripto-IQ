# Ön Kayıt — 4. Tur: Kayan Pencere ve Evren Temizliği (2026-12-21, sonuç görülmeden yazıldı)
Veri, kurulumlar, çıkışlar (HEDEF, İZ), maliyet (%0,3), likidite süzgeci (≥ 10 Mn$), bootstrap: 1. turla aynı. Zaman dilimleri: 1d (2018→), 4h (2020→), 1h (2023→).

## A — Kayan Pencereli Walk-Forward
- Pencere: 12 ay öğren, 3 ay test, 3 ay kaydır.
- Her pencerede yalnız öğrenme döneminde en az 30 işlemi olan ve ortalaması > 0 olan (kurulum, çıkış) çiftleri seçilir; test dönemindeki işlemleri toplanır.
- **Geçme şartı (zaman dilimi başına):** toplam test ortalaması ≥ +%0,5 / işlem, kazanma ≥ %52, test pencerelerinin en az %60'ında ortalama > 0, haftalık kümeli bootstrap p ≤ 0,05 (3 test → Bonferroni değil, BH %10).

## B — Evren Temizliği
- Temiz evren: sinyal anında Binance'te en az 365 günlük geçmişi olan ve 30 günlük ortalama hacmi ≥ 20 Mn$ olan coinler.
- Her (zaman dilimi, kurulum, çıkış) için temiz grup, 1. turdaki ilk %60 öğren / son %40 test bölmesiyle ölçülür.
- **Geçme şartı:** 3. turla aynı: test ≥ 30 işlem, test ort. ≥ +%0,5, kazanma ≥ %52, öğrenme > 0, üç dönem > 0, temiz test ort. > aynı kurulumun tüm evren test ort., BH %10 (en az 48 deneme sayılır).

## Karar
Geçen olursa `KANIT` adayı; canlıya alma kullanıcının. Geçmeyen sonuç olduğu gibi yazılır.
