# Ön Kayıt — Arşiv Soruları (2026-12-22, arşivde birkaç saatlik veri varken yazıldı)
**Amaç:** fiyattan türemeyen veride bilgi var mı? Sorular veri birikmeden sabitlenir; 60 günden önce hesap yapılmaz (betik reddeder).
**Veri:** `arsiv` dalı, saatlik satırlar. Her gün 00:00 UTC'de (en geç 02:00) coinler sıralanır, sonraki 24 saatin getirisine bakılır. O gün en az 15 coin gerekir. Seçilen grup: uçtaki beşte bir (en az 2 coin).
**Ölçü:** seçilen grubun ortalama getirisi − o günkü bütün coinlerin ortalaması. Maliyetsiz; amaç önce bilgi aramak.
**Üç soru (yönü baştan belli):**
1. **Funding:** funding'i en düşük coinler geride kalanları yener.
2. **Açık pozisyon:** açık pozisyonu fiyata göre en az artan (son 24 saat) coinler diğerlerini yener.
3. **Tasfiye:** son 24 saatte uzun tasfiyesi açık pozisyonuna göre en büyük olan coinler toparlar.
**Sınama:** tek yönlü, hafta kümeli bootstrap; üç denemede BH %10; iki yarıda da artı.
**Güç:** 60 günde günlük kabaca %0,5'ten küçük fark görülemez. Geçmemek "etki yok" demek değildir.
**Sonucun kullanımı:** geçen soru yalnız ℹ️ etiket olur; alım kuralı olması için aynı tanımla 120 yeni gün daha ve %0,30 maliyet sonrası artı gerekir. Geçmeyen soru 180. günde bir kez daha bakılır, sonra kapanır.
