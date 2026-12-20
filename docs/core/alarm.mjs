// Fiyat ve gösterge alarmı (site + bot aynı kod). Metin biçimi: "BTC fiyat< 45000; ETH rsi4h< 30; SOL ema200+"
// Türler: fiyat< / fiyat> değer · rsi<tf>< / rsi<tf>> değer (tf: 15m, 1h, 4h, 1d) · ema200+ (günlük kapanış EMA 200'ün üstüne çıktı) / ema200- (altına indi)
// Alarm, koşul YANLIŞTAN DOĞRUYA döndüğünde bir kez çalar (ilk bakışta yalnız durum kaydedilir; fiyat alarmı kurulduğunda koşul zaten doğruysa hemen çalar).
export const TURLER = { "fiyat<": "Fiyat altına inerse", "fiyat>": "Fiyat üstüne çıkarsa", "rsi<": "RSI altına inerse", "rsi>": "RSI üstüne çıkarsa", "ema200+": "Günlük EMA 200 üstüne çıkarsa", "ema200-": "Günlük EMA 200 altına inerse" };
const RE = /^([A-Za-z0-9]{2,12})\s+(fiyat[<>]|rsi(15m|1h|4h|1d)[<>]|ema200[+-])\s*([\d.,]*)$/;
export function alarmOku(metin) {
  const L = []; for (const p of String(metin || "").split(/[;\n]+/)) { const m = p.trim().replace(/\s+/g, " ").match(RE); if (!m) continue;
    const tur = m[2], v = m[4] ? +(m[4].includes(",") ? m[4].replace(/\./g, "").replace(",", ".") : m[4]) : null;   // virgül varsa Türkçe yazım (45.000,5), yoksa nokta ondalık if (!tur.startsWith("ema") && !(v > 0)) continue;
    const tf = m[3] || (tur.startsWith("ema") ? "1d" : null); const c = m[1].toUpperCase(); L.push({ c, tur, tf, v, k: `${c} ${tur}${v != null ? " " + v : ""}` }); }
  return L;
}
export const alarmYaz = L => L.map(a => a.k).join("; ");
// px: anlık fiyat · G: o zaman diliminin hesapla() çıktısı (rsi/ema için). Dönüş: true/false, veri yoksa null.
export function kosul(a, px, G) {
  if (a.tur.startsWith("fiyat")) return px > 0 ? (a.tur.endsWith("<") ? px < a.v : px > a.v) : null;
  const i = G ? G.c.length - 1 : -1; if (i < 0) return null;
  if (a.tur.startsWith("rsi")) { const r = G.rsi[i]; return r == null ? null : a.tur.endsWith("<") ? r < a.v : r > a.v; }
  const e = G.ema200[i], c = px > 0 ? px : G.c[i]; return e == null ? null : a.tur === "ema200+" ? c > e : c < e;
}
// durum: anahtar → son koşul. Çalanları döndürür ve durumu günceller.
export function denetle(L, durum, veri) {
  const cal = []; for (const a of L) { const { px, G } = veri(a), k = kosul(a, px, G); if (k == null) continue; const once = durum[a.k];
    if (k && (once === false || (once === undefined && a.tur.startsWith("fiyat")))) cal.push(a); durum[a.k] = k; }
  return cal;
}
export const alarmMetni = (a, px) => `⏰ ${a.c} alarmı: ${TURLER[a.tur.replace(/(15m|1h|4h|1d)/, "")]}${a.v != null ? " " + a.v : ""}${a.tf && a.tur.startsWith("rsi") ? ` (${a.tf})` : ""}${px ? ` · fiyat ${+px.toPrecision(5)}` : ""}`;
