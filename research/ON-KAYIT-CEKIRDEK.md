# Ön Kayıt — Çekirdek Kasa (2026-12-21, kasa başlamadan yazıldı)
**Kapsam:** kâğıt hesap, ileriye dönük ölçüm. Gerçek emir yok. Kod: `docs/core/cekirdek.mjs`.
**Seçim yanlılığı:** iki parça da 6. turun *sonucuna bakılarak* seçildi; ikisi de o turda geçmedi. Bu yüzden geçmiş sonuç kanıt sayılmaz, yalnız bugünden sonrası sayılır.

## Kurallar (sabit)
- Kasa 10.000 $; yarısı trend, yarısı funding geliri. Her parçada BTC ve ETH eşit (kasanın dörtte biri).
- **Trend (vadeli, kaldıraçsız):** günlük kapanışta 28 ve 90 günlük getirinin ikisi de artıysa uzun, ikisi de eksiyse kısa, karışıksa nakit. Karar gün dönünce uygulanır; tutar yön değişince ve pazartesi yenilenir.
- **Funding geliri:** spot al + aynı miktarda vadeli kısa; son 7 günün funding toplamı > 0 iken. Pazartesi karar verilir (ilk karar kasa başlarken). Pay 1,5'e bölünür (0,5 birim teminat).
- Maliyet: trendde değişen tutarın %0,10'u; funding tarafında yön başına %0,25. Funding: OKX'te gerçekleşen oranlar. Fiyat: spot Binance, vadeli OKX işaret fiyatı.
- Boşta duran paranın getirisi 0 sayılır.

## Sınav
En erken 26 tam hafta sonra, bir kez. Geçme: haftalık ortalama > 0 (4 haftalık blok bootstrap p < 0,05) · yıllık getiri > stabil koin getirisi · en büyük düşüş ≤ %20. Geçse bile gerçek hesap kararı kullanıcınındır; kısa yön gerçek hesapta kullanılamaz. Kural değişirse yeni ön kayıt ve yeni kasa gerekir.
