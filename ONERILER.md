# kriptoIQ Öneri Listesi (2026-12-21)
Kaynak: abd-bot ve bist-bot'ta olup kriptoda olmayanlar + kriptoya özgü eksikler + 1. ve 2. tur ölçümün dersleri.
İşaretler: 🟢 hemen yapılır (gösterim/altyapı, ölçüm gerekmez) · 🔬 önce ölç, sonra aç · 🔑 kullanıcı sır/onay ekler.

## Önce Bunlar (Önerilen Sıra)
1. ✅ **Gerçek telefon bildirimi (Web Push)** 🟢🔑: site kapalıyken bile sinyal telefona düşer. ABD/BIST'teki `webpush.mjs` aynen taşınır. VAPID anahtarını kullanıcı depo sırrına ekler.
2. ✅ **Fiyat ve gösterge alarmı** 🟢: coin sayfasından "BTC 45.000 altı", "ETH RSI < 30", "SOL EMA 200 üstüne çıktı" kurulur. Bot 20 dakikada bir, site açıkken anlık kontrol eder (ABD `watch.mjs`).
3. ❌ **Altcoin kapısı** 🔬 (ölçüldü, 30 denemede geçen yok, `research/SONUC-TUR3.md`): iki turun en net dersi, test döneminde altcoin evreninin yılda %49 kaybettirmesi. Kurulum sinyallerinin "BTC trend payı ≥ %75 ve ETH/BTC 50 gün ortalaması üstünde" kapısıyla ölçülmesi gerekir. Geçerse en büyük iyileşme bu olur.
4. ✅ **Alıcı-satıcı akışı (CVD)** 🔬 (etiket olarak eklendi, canlı karnede ölçülüyor): Binance mum verisinde "agresif alıcı hacmi" alanı zaten ücretsiz geliyor, ek istek gerekmez. Kümülatif hacim farkı, fiyatla uyumsuzluğu ve kırılımda alıcı payı (> %55) etiket olarak eklenir.
5. ✅ **Sinyal mührü** 🟢: her sinyal oluştuğu anda özetlenip (hash) `durum` dalına yazılır. Karne geriye dönük düzeltilemez, güvenilirliği kanıtlanır (ABD `seal.mjs`).

## Kardeşlerden Taşınacaklar
| Özellik | Nerede | Ne kazandırır | İşaret |
|---|---|---|---|
| ✅ Sabah brifingi (09:00) | ABD `morning.mjs` | Gece hareketleri, rejim, açık sinyaller, funding uçları tek mesajda | 🟢 |
| ✅ Telegram komutları (/btc, /sinyal, /karne, /kasa) | ABD `cmd.mjs`, BIST `komut.mjs` | Telefondan sorgu | 🟢🔑 |
| ✅ İşlem otopsisi | ABD/BIST `otopsi.mjs` | Kaybeden işlem neden kaybetti: stop avı, rejim, haber, uzama | 🟢 |
| ✅ Kurulum ligi | ABD `league.mjs` | Kurulumları canlı sonuçla sıralar, aşınanı düşürür | 🟢 |
| ✅ Bildirim kutusu | BIST | Kaçan bildirimler sitede listelenir | 🟢 |
| ✅ Erken uyarı / şok | BIST `erken-uyari.mjs`, `sok.mjs` | BTC 15 dakikada −%3 → "piyasa şoku" uyarısı | 🔬 |
| ⚠️ Kazanma olasılığı (meta-etiket + kalibrasyon) (A/B/C notu + not başına isabet; meta-model 200 canlı sonuçtan sonra) | ABD `metalabel.mjs`, `calib.mjs` | Her sinyale %'lik isabet tahmini | 🔬 en az 200 canlı sonuçtan sonra |
| ✅ 52 hafta zirvesi / pivot uyumsuzluğu | BIST `zirve52.mjs`, `pivot-div.mjs` | Tarama filtresi | 🔬 |
| ✅ Rejim için HMM (gizli Markov) | BIST `hmm-olc.json` | 3 durumlu rejim (boğa, yatay, ayı) | 🔬 |
| ✅ Koyu tema | BIST | Gece kullanımı | 🔑 tema kilitli, yalnız siz isterseniz |
| ✅ Elliott göstergesi | BIST | Yalnız bilgi | ℹ️ |

## Kriptoya Özgü Veri ve Sinyaller
- ✅ **Emir defteri derinliği** 🔬: ±%1 ve ±%2 alış-satış derinliği, büyük duvarlar. Binance `depth20` akışından gelir, yalnız coin sayfası açıkken. İnce defterde stop avı riski etiketi.
- ✅ **Likidasyon akışı** 🔬: büyük uzun pozisyon tasfiyesi dalgası çoğu zaman dibi işaret eder. `forceOrder` akışı yerelde erişilebiliyor; GitHub sunucuları ABD'de olduğundan Binance vadeli engellenebilir, o yüzden yedek kaynak OKX.
- ✅ **Açık pozisyon × funding × fiyat matrisi** 🔬: fiyat ↑ + açık pozisyon ↑ + funding aşırı = kaldıraçlı kalabalık (`kaldirac`). Fiyat ↓ + açık pozisyon ↓ = temizlik (`temizlik`). Fiyat ↓ + açık pozisyon ↑ + eksi funding = kısa yığılma / sıkışma adayı (`kisayigilma`). Üçü de `docs/core/etiket.mjs`'te aktif.
- ✅ **Altcoin sezonu göstergesi** 🟢: BTC payı, ETH/BTC ve TOTAL3 yönü tek kartta. Rejim kartına eklenir.
- ✅ **Sektör ısı haritası ve rotasyon** 🟢: L1, L2, DeFi, yapay zekâ, meme, RWA sepetlerinin 1 gün / 7 gün / 30 gün getirisi. Sektör etiketi CoinGecko kategorilerinden gelir.
- ✅ **Korelasyon sınırı** 🔬: kâğıt kasada aynı kümeden (korelasyon > 0,8) en fazla 2 pozisyon. Alt coinler BTC ile birlikte düşer, çeşitlendirme sanılandan azdır.
- ✅ **Kilit açılımı takvimi** (DefiLlama açık veri seti: coin sayfası + Genel listesi + "Kilit açılımı yakın" etiketi) 🔬: kilit açılımından 7 gün önce alım yapılmaz. Ücretsiz kaynak kısıtlı, şimdilik haberden yakalanıyor.
- ✅ **Yeni listeleme davranışı** 🔬: listelemenin ilk 30 günü genelde zayıf. "Listelenme < 60 gün" etiketi.
- ✅ **Saat ve hafta sonu etkisi** 🔬: hafta sonu düşük hacimde kırılım güvenilmez olabilir. Etiket olarak ölçülür.
- ✅ **Stabil koin arzı** 🟢: USDT + USDC toplam arzının 30 günlük değişimi, piyasaya giren para göstergesi. DefiLlama'dan ücretsiz gelir.

## Göstergeler
- ✅ **Sabitlenmiş VWAP** 🟢: haftalık/aylık açılıştan ve son büyük dipten. Kripto traderlarının en çok baktığı seviye.
- ✅ **Hacim profili** 🟢: en çok işlem gören fiyat (POC) ve değer alanı (VAH/VAL), coin grafiğinde yatay histogram.
- ✅ **Uyumsuzluk taraması** 🔬: RSI, MACD ve CVD'de fiyatla ters yönlü tepe/dip. Etiket ve tarama filtresi.
- ✅ **Ichimoku** 🟢: kriptoda yaygın. Önce bilgi olarak grafikte, sonra ölçülür.
- ✅ **Çoklu zaman dilimi uyumu** 🔬: 4 saatlik sinyal + günlük trend + haftalık yön aynı tarafta mı? Tek bir "uyum puanı".
- ✅ **TradingView eşitleme testi** 🟢: RSI, ATR, Supertrend ve ADX değerleri TradingView ile 0,1 hassasiyetle karşılaştırılır (indikator-esitle). Bir kez yapılır, teste bağlanır.

## Motor ve Ölçüm
- ✅ **Rejime göre ayrı karne** 🟢: her kurulumun boğa, yatay ve ayı dönemindeki sonucu ayrı gösterilir. Bir kurulum yalnız boğada çalışıyorsa bu görünür olur.
- ✅ **Kayan pencereli walk-forward** 🔬: tek bölme yerine 12 aylık öğren + 3 aylık test, kaydırarak. Sonuç tek bir döneme bağlı kalmaz.
- ✅ **Evren temizliği** 🔬: en az 1 yıllık geçmiş, 30 günlük ortalama hacim ≥ 20 Mn$; stabil, sarılı ve kaldıraçlı tokenlar hariç. Bunu ölçümde ve canlıda aynı kural yapmak gerekir.
- ✅ **Portföy risk frenleri** 🔬: toplam açık risk ≤ %6. Kâğıt kasa haftada −%8'e düşerse yeni alım durur. Art arda 5 kayıpta pay yarıya iner.
- ✅ **Sinyal kalite notu (A/B/C)** 🔬: olumlu ve olumsuz etiketlerin toplamı. Yalnız etiket tablosu ≥ 20 + 20 sonuca ulaşınca.
- ✅ **Nakitte bekleme getirisi** ℹ️: "SAT/uzak dur" dönemlerinde stabil koin faizinin bilgi olarak gösterilmesi. Açığa satış yok.

## Mühendislik
- ✅ **Veri yedekliliği** (OKX → Coinbase; 4 saat ve hafta Coinbase'te 1 saat/günden birleştirilir) 🟢: Binance erişilemezse OKX → Coinbase'e otomatik geçiş. Kaynak sağlık ekranında görünür.
- ✅ **`app.mjs`'yi bölmek** (`docs/ekran/`: ana, portföy, piyasa, karne, coin, ayar + testli `hesap.mjs`; app.mjs 78 → 29 KB) 🟢: ekranlar ayrı modüllere (ana, sinyal, portföy, piyasa, karne). Bakımı kolaylaşır, ilk açılış hızlanır.
- ✅ **Site hata kaydı** 🟢: kullanıcının tarayıcısında oluşan hatalar yerel olarak tutulur, sağlık ekranında görünür.
- ✅ **Defter arşivi** 🟢: kapanan işlemler 5.000'i geçince aylık dosyalara bölünür, `panel.json` küçük kalır.
- ✅ **Uçtan uca ekran testi** 🔑: her yayında 16 ekran telefon boyutunda otomatik açılır. Playwright kurulumu gerektirir, sorulur.
- ✅ **Durum dalı yedeği** 🟢: haftalık `panel.json` anlık görüntüsü ayrı dosyada saklanır. Kazayla silinirse karne kaybolmaz.

## Site ve Uygulama
- ✅ **Grafikte geçmiş sinyaller** 🟢: grafikte her sinyalin giriş, stop ve hedefi, sonucuyla (✓/✕) birlikte. Güveni en hızlı artıran görsel.
- ✅ **Grafik çizim araçları** (yatay seviye + seviyeden alarm, iki noktalı trend çizgisi) 🟢: yatay seviye ve trend çizgisi, yerelde saklanır. Seviyeye alarm bağlanabilir.
- ✅ **İzleme listesi ısı haritası** 🟢: favorilerin günlük getirisi kutu kutu.
- ✅ **İşlem günlüğü** 🟢: kendi trade'lerinize not, R çoklu, kurulum adı; aylık rapor ve CSV dışa aktarma.
- ✅ **Coin karşılaştırma** 🟢: iki coinin normalize grafiği ve oranı (ör. SOL/ETH).
- ✅ **Ana ekrana ekleme rehberi** 🟢: iPhone'da "Paylaş → Ana Ekrana Ekle" adımları. Web Push yalnız böyle çalışır.

## Bilinçli Olarak Önerilmeyenler
- Vadeli, kaldıraç, açığa satış, grid/martingale botu: değişmez ilke.
- Gerçek Binance hesabına emir: anahtar gönderilmez. Kâğıt kasa yeter.
- "Yapay zekâ tahmini" ile doğrudan al-sat: ölçülemeyen kural canlıya girmez.
