# Yol Haritası — EAGLE EYE: kriptoIQ
Hedef: 7/24 canlı Binance verisiyle çalışan, ölçülmüş kurallarla anlık **spot ALIM / ÇIKIŞ** sinyali üreten site + uygulama + arka plan botu (bistIQ ve US IQ ile aynı mantık).

## Başlangıç Durumu (2026-12-20)
- `docs/index.html` BIST uygulamasının eski derlemesi (BIST hisse listesi ve KAP kodu içinde). Kaynağı bist-bot'ta silindi → `tools/esitle.sh` artık çalışmaz.
- Eski motor göstergeleri 2–4 haneye yuvarlıyor → düşük fiyatlı coinlerde (SHIB, PEPE) Supertrend, MACD, ATR bozuk.
- Fiyat akışı yok (istek atıp bekliyor); site kapalıyken sinyal üreten bot yok; GitHub'da depo henüz yok.

## Mimari
`docs/core/` = **tek çekirdek** (saf ES modülü). Site, bot ve ölçüm aynı dosyayı kullanır → ekrandaki sinyal = ölçülen sinyal.

| Katman | Yer | Görev |
|---|---|---|
| Gösterge | `docs/core/gosterge.mjs` | Tam hassasiyet, TradingView (Wilder) tanımları |
| Veri | `docs/core/veri.mjs` | Binance REST + WebSocket, kopunca yeniden bağlanma, eksik mum tamamlama |
| Motor | `docs/core/motor.mjs` | Kurulumlar, giriş/stop/hedef, rejim, çıkış |
| Ölçüm | `research/` | Walk-forward karne; ön kayıtlı eşikler |
| Bot | `bot/` | Site kapalıyken 7/24 tarama, bildirim, canlı karne |

## Adımlar
1. **Canlı Çekirdek** — gösterge + veri akışı + motor + testler.
2. **Ölçüm** — kurulumlar 15dk / 1s / 4s / 1g mumlarda; geçen ✅, geçmeyen ℹ️ bilgi.
3. **Canlı Site** — yeni ana ekran: anlık fiyat, canlı sinyal listesi, coin sayfası (grafik + giriş/stop/hedef), rejim şeridi. Tema, yazı tipi, logo aynı. Eski ekran, onay gelene kadar durur.
4. **7/24 Bot** — sunucuda sürekli tarama; sinyal defteri ve canlı karne. (İş akışı dosyası = kullanıcı onayı.)
5. **Bildirim** — Telegram + site bildirimi; aynı coin + yön 6 saatte 1, gece yalnız güçlü sinyal.
6. **Portföy ve Kâğıt İşlem** — sanal kasa, ¼ Kelly tavan %5, açık pozisyon takibi, kademeli kâr alma gölgesi.
7. **Sıfır Toplam ve Eğitim Kuralları** — spread (canlıda), stop avı, funding, kalabalık, dağıtım günü, RS; hepsi önce etiket + karne.
8. **Haber ve Yapay Zekâ Yorumu** — kanıt paketinden kısa yorum; anahtar kullanıcıda.
9. **Cila** — telefon görünümü, hız, çevrimdışı, sağlık ekranı, haftalık yeniden ölçüm.

## Durum (2026-12-20)
| Adım | Durum |
|---|---|
| 1 Canlı Çekirdek | ✅ |
| 2 Ölçüm, 1. tur | ✅ 48 denemede geçen yok → kurallar ℹ️ bilgi (`research/SONUC-2026-12-20.md`) |
| 2b Ölçüm, 2. tur | ✅ 11 portföy kuralında geçen yok; BTC trend filtresi düşüşü yarıya indirdi ama kanıtlanmadı → ℹ️ (`research/SONUC-TUR2.md`) |
| 2c Ölçüm, 3. tur | ✅ Altcoin kapısı: 30 denemede geçen yok, kapı 14/30 iyileştirdi (yazı-tura) → kullanılmıyor (`research/SONUC-TUR3.md`) |
| 2d Ölçüm, 4. tur | ✅ Kayan pencere ve temiz evren: geçen yok; temiz evren 19/30 iyileştirdi (`research/SONUC-TUR4.md`) |
| 2e Öneriler | ✅ `ONERILER.md`: veri, gösterge, motor, mühendislik ve site maddeleri; kısmi olanlar ⚠️ ile işaretli |
| 2f Kaldıraçlı kâğıt kasa + 5. tur | ✅ Uzun + kısa vadeli model; geçen yok, yalnız bilgi (`research/SONUC-TUR5.md`) |
| 2g 6. tur: farklı kazanç kaynakları | ✅ 45 denemede geçen yok; BTC+ETH funding geliri en umut vereni (`research/SONUC-TUR6.md`) |
| 2h Çekirdek Kasa + vadeli fiyat | ✅ BTC+ETH trendi + funding geliri, ileriye dönük kâğıt ölçüm (`research/ON-KAYIT-CEKIRDEK.md`); kaldıraçlı kasa OKX vadeli fiyatıyla; hisse tokenları evren dışı |
| 2i 7. tur: kısa sinyal, spot çıkışı | ✅ 32 denemede geçen yok (`research/SONUC-TUR7.md`); ölçümler artık GitHub Actions'ta |
| 2j Doğruluk paketi | ✅ bağımsız gün sayımı, gerçek maliyet, kural sürümü, Çekirdek Kasa B, trade yedeği, Günün Kararı, mum saklama |
| 2k 8. tur: sinyal seçimi | ✅ 33 denemede geçen yok; süzgeç günlük ve 4 saatte kötüyü ayıklıyor (`research/SONUC-TUR8.md`) → Aday Ligi, Puan Yarışı |
| 2l Canlı sınav sağlamlığı | ✅ puan bağlamı bütün likit evrenden, günlük sağlama, Günlük Kırılım Adayı (`research/ON-KAYIT-KIRILIM-ADAY.md`) |
| 2m 9. tur: Risk Sınavı | ✅ Sharpe 3/3 geçti, düşüş 0/3 (`research/SONUC-TUR9.md`) → Spot Çekirdek Kasa ℹ️, 26 haftalık canlı sınav |
| 2n Süzgeç Nöbeti | ✅ üç ayda bir GitHub'da yeni aday model (`research/ON-KAYIT-NOBET.md`), ilk otomatik nöbet 5 Ocak 2027 |
| 2o Veri Arşivi | ✅ saatlik spread, derinlik, funding, açık pozisyon, tasfiye (`durum` dalı → `veri/AY.ndjson`) |
| 2p 10. tur: Görülmemiş Veri | ✅ 0/2; kural 2012–2017 BTC'de tutmadı (`research/SONUC-TUR10.md`) |
| 2r 11. tur: Düşüş Freni | ✅ şart geçmedi, fren eklenmedi (`research/SONUC-TUR11.md`) |
| 2s Arşiv Soruları | ⏳ üç soru sabit (`research/ON-KAYIT-ARSIV.md`); 60 gün dolunca `olcum.yml -f is=arsiv`. Kalıcı kopya: `arsiv` dalı |
| 3 Canlı Site | ✅ https://mfeyavuz-byte.github.io/EAGLE-EYE-kripto-IQ/ |
| 4 7/24 Bot | ✅ `.github/workflows/bot.yml` zinciri, durum `durum` dalında |
| 5 Bildirim | ✅ site bildirimi + Telegram + ntfy; sırları (TG_TOKEN, TG_CHAT ya da NTFY_TOPIC) kullanıcı ekler |
| 6 Portföy ve Kâğıt Kasa | ✅ kâğıt kasa (30 sonuçtan sonra ¼ Kelly, tavan %5), kademeli kâr alma gölgesi, trade takibi, pozisyon hesabı |
| 7 Sıfır Toplam ve Eğitim Kuralları | ✅ 12 eğitim kuralı (uzama, yeniden giriş, sert düşüş, büyük olay, dağıtım/takip günü, RS, swing profili, kademeli gölge, UT Bot, sayı denetçisi, fincan-kulp, dolar) + 8 sıfır toplam (spread, stop avı, funding + açık pozisyon, kalabalık, haber kovalama, Kelly, aşınma, oynak saat); hepsi etiket, karnede ölçülür |
| 8 Haber ve Yapay Zekâ | ✅ haber + yerel özet; yapay zekâ yorumu kullanıcının anahtarıyla |
| 9 Cila | ✅ telefon görünümü, sağlık ekranı, haftalık ölçüm |

## Sıradaki
- Canlı karne ve etiket tablosu birikince (≥ 20 + 20 sonuç) etiketlerin işe yarayıp yaramadığına bakılır.
- 3. tur fikirleri: BTC trend filtresinde daha uzun örneklem, sepet sinyali, haftalık ölçümle sinyal aşınması.
