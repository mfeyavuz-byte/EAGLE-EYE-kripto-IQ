---
name: trade-motoru-egitimi
description: kriptoIQ trade motoru eğitimi kuralları (ABD'de 12 kural, Çağkan Yapıcı–İlker · Cuma Çevik · Bora Özkent kaynaklı) — kriptoya uyarlanmış hâli; hepsi önce etiket + karne.
---
Başlık her yerde "Trade Motoru Eğitimi Kuralları" ("video" deme). Yalnız spot ALIM. ABD karşılığı: abd-bot `bot/video.mjs` (saf fonksiyonlar, test/video.test.mjs) — mantığı oradan taşı.
1 Uzama: kapanış 50 gün ort. + 7 ATR üstü → ℹ️ · 2 Yeniden giriş: stopla kapanana 5 gün içinde daha yüksekten giriş → ℹ️
3 Sert düşüş: son 3 günde ≥ %8 günlük mum (kripto boşluk yok, mum gövdesi) → ℹ️ · 4 Büyük olay: token kilit açılımı / borsa listeleme haberi ≤ 2 gün → ℹ️
5 Dağıtım günü: BTC'de 25 günde ≥ 5 (≥ %0.5 düşüş + hacim artışı), takip günü (dipten 4.+ gün ≥ %2 artış + hacim) → temkin notu
6 RS: 12 ay getirisi (son çeyrek ×2) evrende 1–99; RS ≥ 80 teyit · BTC'ye göre güç
7 Swing profili: piyasa değeri ≥ 300M$, 20g ADR > %3, 24s hacim ≥ 10M$, EMA 21 ve 50 üstü
8 Kademeli kâr alma (gölge): %25 +1R (stop başa baş) · %25 +2R · kalan EMA21 · 9 Heikin-Ashi + UT Bot (anahtar 1, ATR 10, HA kaynak) + EMA 8/21; giriş/stop GERÇEK fiyattan
10 Sayı denetçisi: yayın/çizim öncesi NaN, sıfır fiyat, > %80 günlük değişim · 11 Fincan-kulp dedektörü (etiket) · 12 Makro: DXY yönü / küresel likidite → ℹ️ bilgi
Canlı: ≥ 20 + 20 sonuç ve ≥ 0.5 puan fark → olumsuz kural ℹ️ not, olumlu kural ✅ not; fikir SİLİNMEZ.
