---
name: kod-inceleme
description: kriptoIQ commit öncesi inceleme ve "fix bugs / genel tarama / son kontroller" — kalıcı kurallar + geçmiş hata kökleri kontrol listesi.
---
Tek komut: `node tools/check.mjs` (JSON, sır, e-posta, robot emojisi, simge kilidi, skill biçimi, kanca sözdizimi).
Kontrol listesi (ABD + BIST'ten öğrenilenler):
1. Gerçek hesap ilkesi: yalnız spot ALIM; gerçek vadeli emir/API ve opsiyon satışı yok. Kaldıraç + açığa satış yalnız kâğıt kasada (`docs/core/vadeli*.mjs`).
2. Ölçülmemiş kural canlı değil ("ℹ️ bilgi"); rejim uyarısı sinyali silmez.
3. Sır/e-posta depoda yok; anahtar yalnız kullanıcının cihazında (localStorage).
4. Açılış çizimi: betikte AŞAĞIDA tanımlı sabite ilk çizimde erişme (TDZ, `catch {}` sessiz yutar) → açılış satırları en sonda.
5. Veri aralığı: Yahoo `range=max` aralığı küçültür (haftalık → aylık); açık aralık ver, nokta aralığını doğrula. Binance klines en çok 1000 mum/istek.
6. Regex ile toplu değişiklikte değişken adlarını bozma (ABD'de " TR" silinirken `const TR` gitti) — değiştirmeden önce eşleşmeleri say.
7. Emoji: iPhone'da renkli için FE0F (⚠️ 🛡️ ⏱️); robot emojisi yasak.
8. Servis çalışanı: yayında CACHE sürümü artar, navigasyon `no-cache`; aksi hâlde kullanıcı eski sürümü görür.
9. Tekrar eden başlık/blok yok; boş blok gizlenir; başlıklar Her Kelime Büyük.
10. Sayı girişi: Türkçe binlik nokta. Dolar tutarı `para()` ("6.500" = 6500), coin fiyatı ve adet `sayi()` (1.234 ondalık); elle `parseFloat` yazma.
Rapor: ne koşuldu + sayılar · bulunan hata (neden + düzeltme + doğrulama) · doğrulanamayan · commit kimliği + kullanıcının tek adımı.
