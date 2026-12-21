promptu yazan kişinin çok başarılı bir trader olduğunu, tüm grafikleri ve indikatörleri anlayabildiğini, en sade en şık ve en düzgün işleri istediğini, en iyi sonuçları alacak kod ve trade motoruna sahip olmak istediğini bilmeli.

# EAGLE EYE: kriptoIQ (kriptopara-bot)
Kripto (Binance spot) canlı sinyal + karar motoru. Tek sayfa PWA: `docs/` (GitHub Pages → main /docs). Motorun tek kaynağı `docs/core/` (site, bot ve ölçüm aynı dosyayı kullanır); yol haritası `YOL-HARITASI.md`. Site `docs/app.mjs` (çekirdek, yönlendirme, olaylar) + ekranlar `docs/ekran/*.mjs` (ana, portfoy, piyasa, karne, coin, ayar; saf hesaplar `hesap.mjs`), bot `bot/run.mjs` (GitHub Actions zinciri, durum `durum` dalında). Eski ekran `arsiv/`; `tools/esitle.sh` artık çalışmaz.
Kardeşler: `~/Desktop/abd-bot` (EAGLE EYE: US IQ — ABD hisse + opsiyon) · `~/Desktop/bist-bot` (bistIQ). Kurallar, skill'ler ve öğrenilen hatalar üçünde ortak mantıkla yürür.

# Değişmez talimatlar
- Gerçek hesap: yalnız kaldıraçsız SPOT; gerçek vadeli emir/API yok. Kâğıt kasada kaldıraç ve açığa satış SERBEST (ölçüm için; kullanıcı kararı 2026-12-21). Spot sinyallerde "SAT" = eldekini kapat/uzak dur. Opsiyon SATIŞI yok.
- Önce ölç, sonra aç: yeni kural = önce etiket + karne (walk-forward), kanıtlanınca canlı; ölçülmeyen kural "ℹ️ bilgi". "Temkinli ol ama kaldırma": rejim/risk uyarı ekler, sinyali silmez. Çekirdek özellik sorulmadan kaldırılmaz.
- Claude token / API anahtarı / şifre GİRMEZ; sırları kullanıcı ekler. Depoya sır, kişisel e-posta YAZILMAZ (yalnız ornek@ örnekleri).
- İzin/onay istemeden ÖNCE kısa Türkçe: ne değişecek, neden, onaylamazsan ne olur. Komutları güvenlik istemine takılmayacak sadelikte kur (karmaşık heredoc yerine betik dosyası).
- 💻 Ölçüm / backtest koşuları Mac'te KOŞMAZ, yalnız GitHub Actions'ta (`gh workflow run olcum.yml -f is=…`); Mac'te yalnız birim testleri (kullanıcı kararı 2026-12-21).
- Push'u kullanıcı yapar (GitHub Desktop → Push origin). Claude yalnız `tools/yayinla.sh` ile commit atar.
- Kısa Türkçe, token tasarruflu; başlıklar özenli Türkçe, her kelime büyük harfle.

# 🔒 KİLİTLER (kullanıcı AÇIKÇA istemedikçe DEĞİŞMEZ)
- Uygulama simgesi ve logo = kartallı EAGLE EYE logosu (`docs/eagle-logo.png`, `icon-*.png`, `apple-touch-icon.png`) · robot emojisi yasak (yerine 🦾) · yazı tipi/tema kullanıcı istemeden değişmez. `.claude/kilit.json` + `hooks/kilit.mjs` + `tools/check.mjs`.
- 🛡 Dış kod kilidi (`.claude/hooks/dis-kod.mjs`, bist-bot ile aynı): dış kod (başka depo, gist, web, notebook) yalnız okunur; `curl … | sh` yasak. Paket kurma, dış depo/kod indirme, içe aktarma, kalıcı Mac değişikliği, `.env`/gizli anahtar okuma, anahtarı gerçek işlem ucuna (Binance) gönderme, kilit/ayar/iş akışı değişikliği kullanıcıya sorulur. Veri indirmek, okumak ve proje kodunu düzenlemek her zaman serbest. Kilidi gevşetmek yalnız kullanıcı onayıyla.

# Beceri kuralları (zorunlu — kullanıcı söylemese de)
- Çok maddeli / büyük istek → ÖNCE is-plani
- "fix bugs", "genel tarama", "son kontroller", commit öncesi → kod-inceleme; hata düzeltince → hata-gunlugu
- "çalışıyor mu", "site güncellenmedi", "push ettim" → canli-durum
- Kod işine başlarken → proje-hafizasi · yeni özellik → ozellik-ekle (+ bildirim-politikasi)
- Yeni sinyal / strateji / backtest → olc-sonra-ac · trade motoru eğitimi kuralları → trade-motoru-egitimi
- Spread / kayma / stop avı / likidasyon / funding / kalabalık / Kelly → sifir-toplam (yalnız spot ALIM, önce ölç)
- Rejim / BTC trendi / korku-açgözlülük → rejim · TradingView farkı → indikator-esitle · veri kaynağı → veri-kaynaklari
- Site düzenleme → site-duzenle + ui-bilesen; görünüm → telefon-onizleme · coin logoları → logo
- "BIST'teki gibi", "ABD'deki gibi", bist-bot'tan güncelle → kardes-esitle
- "öneri ver", "ne geliştirelim" → oneri (ISTEKLER.md); her oturum sonunda yeni istek/karar ISTEKLER.md'ye
- Her tamamlanan iş sonunda (denmese de) → yayinla (`tools/yayinla.sh`)
Otomatik: `.claude/hooks/route.mjs` her prompttan skill ipucu ekler (↪ satırı) — ona uy. Kısa kodlar: fb (fix bugs+tarama) · cd (canlı durum) · on (öneri) · yay (commit) · tel (telefon görünümü) · zs (sıfır toplam) · bt (backtest) · es (bist-bot'tan eşitle).
