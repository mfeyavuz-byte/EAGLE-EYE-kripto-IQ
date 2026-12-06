// UserPromptSubmit: prompttan skill ipucu (↪ satırı) + kısa kodlar. Token tasarrufu: doğru skill'i ilk seferde yükle.
import { readFileSync } from "node:fs";
let p = ""; try { p = JSON.parse(readFileSync(0, "utf8")).prompt || ""; } catch {}
const t = p.toLocaleLowerCase("tr");
const CODES = { fb: ["kod-inceleme", "hata-gunlugu", "yayinla"], cd: ["canli-durum"], on: ["oneri"], yay: ["yayinla"], tel: ["telefon-onizleme"], zs: ["sifir-toplam"], bt: ["olc-sonra-ac"], es: ["kardes-esitle"] };
const MAP = [
  [/fix bugs|genel tarama|son kontrol|uyum kontrol/, ["kod-inceleme", "hata-gunlugu"]],
  [/çalışıyor mu|güncellenmedi|push ettim|canlı durum|açılmıyor/, ["canli-durum"]],
  [/öneri|öner\b|ne geliştir|fikir ver/, ["oneri"]],
  [/backtest|ölç|test et|işe yarar|strateji|sinyal ekle|walk.?forward|karne/, ["olc-sonra-ac"]],
  [/eğitim kural|trade motoru eğitimi|uzama|fincan|dağıtım günü|\brs\b|ut ?bot|heikin|kademeli/, ["trade-motoru-egitimi"]],
  [/sıfır toplam|zero.?sum|spread|kayma|stop av|likidasyon|funding|kalabalık|kelly|aşınma/, ["sifir-toplam"]],
  [/rejim|btc trend|dominans|korku|temkin/, ["rejim"]],
  [/bildirim|uyarı|e-?posta|spam/, ["bildirim-politikasi"]],
  [/veri|kaynak|binance|coingecko|gecikmeli/, ["veri-kaynaklari"]],
  [/tradingview|indikatör|rsi|macd|supertrend/, ["indikator-esitle"]],
  [/site|uygulama|\bapp\b|sekme|tasarım|kart|ekran|başlık|menü|grafik/, ["site-duzenle", "ui-bilesen"]],
  [/telefon|iphone|görünüm/, ["telefon-onizleme"]],
  [/coin logo|logo/, ["logo"]],
  [/bist|abd|us iq|bist-bot|abd-bot|eşitle|güncel derleme/, ["kardes-esitle"]],
  [/ekle|özellik|yeni ekran/, ["ozellik-ekle"]],
];
const s = new Set();
for (const w of t.split(/[\s,.;]+/)) for (const k of CODES[w] || []) s.add(k);
for (const [re, ks] of MAP) if (re.test(t)) ks.forEach(k => s.add(k));
if (t.split(/\s+/).length > 25 || (t.match(/ayrıca|ve ayrıca|\d\)/g) || []).length >= 2) s.add("is-plani");
if (/simge|ikon|icon|logo|yazı tipi|font/.test(t)) console.log("🔒 Kilit: kartallı simge/logo, başlık ve robot emojisi yasağı .claude/kilit.json + hooks/kilit.mjs ile korunur — kullanıcı AÇIKÇA istemedikçe değiştirme.");
if (s.size) console.log(`↪ Otomatik yönlendirme: skill → ${[...s].join(", ")} · kod değişirse bitişte yayinla. Yalnız ilgili olanı yükle.`);
