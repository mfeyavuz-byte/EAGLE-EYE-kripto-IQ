# Ön Kayıt — 8. Tur: Sinyal Seçimi (2026-12-21, sonuç görülmeden yazıldı)
**Soru:** mevcut 5 kurulumun sinyalleri içinden kazananı önceden ayırabiliyor muyuz? Yeni kurulum eklenmez.
**Bilinen yanlılık:** aynı yıllara yedi tur bakıldı; kurulumlar ve özellik fikirleri bu geçmişi görmüş bir akıldan çıkıyor. Bu yüzden geçen aday bile canlıya "kanıtlı" girmez, önce Aday Ligi'nde yeni veriyle sınanır.
**Veri:** Binance spot, hisse tokenları hariç, son 2026-12-20. Günlük 2018→, 4 saat 2020→, 1 saat 2023→. Evren: 30 günlük ort. hacim ≥ 10 Mn$, ≥ 60 gün. Maliyet %0,30. Koşu GitHub Actions'ta. Test = sürenin son %40'ı.
**Alınmayan veri:** açık pozisyon ve funding geçmişi (bulut sunucusundan toplu ve güvenilir alınamıyor); funding 2. turda işe yaramamıştı.

## 1 — Röntgen (teşhis, deneme sayılmaz)
Kurulum × zaman dilimi: giriş açılışından 1, 3, 5, 10, 20 mum sonra coin getirisi − evrenin aynı andaki ortalaması.
"Yaşayan kurulum": **yalnız öğrenme döneminde** 10 mumluk fark > 0. 4. bölüm yalnız bunlara uygulanır.

## 2 — Sinyal Süzgeci (6 deneme: 3 zaman dilimi × 2 model)
- Özellikler `docs/core/suzgec.mjs` içinde sabit: alıcı akışı (3 ve 20 mum), oynaklık, oynaklık değişimi, EMA 200 ve 50 uzaklığı, RSI, ADX, hacim, 20 mumluk hareket, göreli güç, BTC uzaklığı ve 28 günlük yönü, piyasa genişliği, likidite, yaş, aynı anda çıkan sinyal oranı, kurulum türü.
- Hedef: HEDEF çıkışlı net sonuç, R cinsinden (−1,5 … +2 arası kırpılır). Aynı anda çıkan sinyallerin ağırlığı 1/√adet.
- Modeller: (a) doğrusal sırt regresyonu (özellik + karesi), (b) 150 küçük karar ağacı (derinlik 2, öğrenme hızı 0,05). Ayar aranmaz.
- Yürüyen öğrenme: her çeyrekte yeniden, yalnız o güne kadar **kapanmış** işlemlerle. İlk tahmin: günlük ve 4 saatte 2 yıl, 1 saatte 1 yıl sonra. Seçilmiş = tahmin, eğitim tahminlerinin en üst %20 eşiğinin üstünde.
- Akış özelliklerinin katkısı ayrıca raporlanır (akışsız aynı model); deneme sayılmaz.

## 3 — Günün En İyisi (6 deneme: 3 zaman dilimi × günde 1 ya da 2)
(b) modeliyle seçilmişler içinden, aynı UTC gününde en yüksek tahminli 1 / 2 sinyal. (Gün içi sıralama bir miktar ileriyi görür: canlıda gün bitmeden kesin sıra bilinmez; bu yüzden üst sınır sayılır.)

## 4 — Çıkış (en çok 30 deneme: yaşayan kurulum × 2)
E1: 3. mumun kapanışı girişin altındaysa sonraki açılışta çık, değilse HEDEF. E2: hedef yok, stop 3 ATR, 10. mum kapanışında çık.

## 5 — Teyitli Giriş (15 deneme: 5 kurulum × 3 zaman dilimi)
Sinyal mumunun tepesi sonraki 3 mumda aşılırsa o fiyattan (+%0,05 kayma, boşlukta açılıştan) gir, aşılmazsa iptal. Stop ve hedef girişten 2 / 3 ATR. Giriş mumunda stop sayılır, hedef sayılmaz (kötümser).

## Geçme Şartı
Test ≥ 100 işlem · test net ort. ≥ +%0,5 · kâr faktörü ≥ 1,2 · test öncesi dönem > 0 · üç dönem > 0 · BH %10, deneme sayısı 57 sabit. 2 ve 3 için ek: seçilmişlerin testteki ortalaması bütün sinyallerden yüksek.

## Aday Ligi (canlı)
Son model bütün geçmişle bir kez eğitilir ve **dondurulur** (`docs/veri/suzgec.json`). Bot her sinyale puan yazar; "Seçilmiş" ile kalanlar ayrı sayılır. Karar: en az 60 ayrı günde seçilmiş sinyal, seçilmiş net ort. > 0 ve kalanlardan yüksek, gün kümeli %90 aralığın altı > 0. Sağlanana kadar her şey ℹ️ bilgi.
