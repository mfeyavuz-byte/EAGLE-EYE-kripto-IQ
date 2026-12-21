// Ekranların saf hesapları (DOM yok, test edilir): emir defteri derinliği, likidasyon toplamı, coin kıyası, CSV metni.

// Emir defteri: [fiyat, miktar] dizileri → ±%1/±%2 USDT derinlik, dengesizlik, ±%5 içindeki en büyük duvar; ulas = defter ±%2'yi kapsıyor mu
export function derinlik(bids, asks) {
  const b = bids.map(r => [+r[0], +r[1]]), a = asks.map(r => [+r[0], +r[1]]), m = (b[0][0] + a[0][0]) / 2, top = (L, f) => L.filter(([p]) => f(p)).reduce((s, [p, q]) => s + p * q, 0);
  const b1 = top(b, p => p >= m * 0.99), a1 = top(a, p => p <= m * 1.01), b2 = top(b, p => p >= m * 0.98), a2 = top(a, p => p <= m * 1.02);
  const duvar = [...b.map(x => [...x, "alış"]), ...a.map(x => [...x, "satış"])].filter(([p]) => Math.abs(p / m - 1) <= 0.05).sort((x, y) => y[0] * y[1] - x[0] * x[1])[0];
  return { m, b1, a1, b2, a2, duvar, den: (b2 - a2) / (b2 + a2 || 1), ulas: b.at(-1)[0] <= m * 0.98 && a.at(-1)[0] >= m * 1.02 };
}

// Likidasyon olayları [{ c, u (uzun mu), v (USDT) }] → coin başına { uzun, kisa }
export function likTopla(L) { const o = {}; for (const x of L) { const y = (o[x.c] ??= { uzun: 0, kisa: 0 }); y[x.u ? "uzun" : "kisa"] += x.v; } return o; }

// Coin kıyası: [[coin, günlük mumlar]] ve gün sayısı → her coin için normalize seri, getiri, yıllık oynaklık, en büyük düşüş, BTC korelasyonu
export function kiyasHesap(seriler, n) {
  const O = seriler.filter(([, m]) => m?.length > 1).map(([c, m]) => { const L = m.slice(-n), b = L[0].c, g = L.slice(1).map((x, i) => x.c / L[i].c - 1), ort = g.reduce((s, x) => s + x, 0) / g.length, sd = Math.sqrt(g.reduce((s, x) => s + (x - ort) ** 2, 0) / g.length);
    let tep = 0, dd = 0; for (const x of L) { tep = Math.max(tep, x.c); dd = Math.min(dd, x.c / tep - 1); } return { c, t: L.map(x => x.t), p: L.map(x => x.c / b - 1), g, get: L.at(-1).c / b - 1, vol: sd * Math.sqrt(365), dd }; });
  const B = O.find(x => x.c === "BTC");
  for (const x of O) { if (!B || x === B) { x.kor = x === B ? 1 : null; continue; } const M = new Map(B.t.slice(1).map((t, i) => [t, B.g[i]])), P = x.t.slice(1).map((t, i) => [x.g[i], M.get(t)]).filter(z => z[1] != null);
    if (P.length <= 10) { x.kor = null; continue; } const ma = P.reduce((s, z) => s + z[0], 0) / P.length, mb = P.reduce((s, z) => s + z[1], 0) / P.length; let u = 0, v = 0, w = 0; for (const [p, q] of P) { u += (p - ma) * (q - mb); v += (p - ma) ** 2; w += (q - mb) ** 2; } x.kor = v && w ? u / Math.sqrt(v * w) : null; }
  return O;
}

// CSV (Excel TR): ; ayraç, virgüllü ondalık, metin tırnakta, başta BOM
export function csvMetni(baslik, satirlar) { const h = v => v == null ? "" : typeof v === "number" ? String(+v.toFixed(6)).replace(".", ",") : `"${String(v).replace(/"/g, '""')}"`; return "\ufeff" + [baslik, ...satirlar].map(r => r.map(h).join(";")).join("\r\n"); }
// Günün kararı: rejim + BTC/ETH trendi (1, 0, −1) → tek cümle. Bilgi; al/sat emri değil.
export function gununKarari({ rejim, btc, eth, fng }) {
  if (btc == null || eth == null || !rejim) return null; const y = v => (v > 0 ? "yukarı" : v < 0 ? "aşağı" : "karışık"), kotu = btc < 0 && eth < 0, iyi = btc > 0 && eth > 0 && rejim === "RİSK AÇIK";
  return { ton: kotu ? "dn" : iyi ? "up" : "", baslik: kotu ? "Yeni alım için ortam zayıf" : iyi ? "Ortam alım yönünde" : "Ortam kararsız", neden: `${btc === eth ? `BTC ve ETH trendi ${y(btc)}` : `BTC trendi ${y(btc)}, ETH trendi ${y(eth)}`} · rejim ${rejim.toLocaleLowerCase("tr-TR")}${fng != null ? ` · korku-açgözlülük ${fng}` : ""}` };
}
// Bugün (UTC) açılan yüksek puanlı 4 saatlik ve günlük sinyal sayısı; lig başlamadıysa null
export const bugunAday = (D, t) => (D?.ligV ? D.acik.filter(a => a.sec && (a.tf === "4h" || a.tf === "1d") && Math.floor(a.t0 / 864e5) === Math.floor(t / 864e5)).length : null);
// Eldeki pozisyon uyarıları (bilgi). gun: günlük Supertrend yönü · kisa4: son 6 kapanmış 4 saatlik mumda "Aşağı Trend Dönüşü" var mı · atr: 4 saatlik ATR
export function tradeUyari({ px, s, atr, gun, kisa4 }) { const o = []; if (px > 0 && s > 0 && px > s && atr > 0 && px - s < atr) o.push("Stop çok yakın"); if (kisa4) o.push("4 saatlik trend aşağı döndü"); if (gun === -1) o.push("Günlük trend aşağı"); return o; }
// Cihaz yedeği: yalnız pozisyon, günlük, favori, karşılaştırma ve hesap ayarı (API anahtarı ve bildirim aboneliği ASLA yazılmaz)
const COIN = /^[A-Z0-9]{1,15}$/, SAY = v => (v == null || v === "" ? null : Number.isFinite(+v) ? +v : null);
export const yedekYap = V => JSON.stringify({ uyg: "kriptoIQ", v: 1, t: Date.now(), trade: V.trade, gunluk: V.gunluk, fav: V.fav, kiyas: V.kiyas, hesap: V.hesap });
export function yedekOku(metin) {
  let j; try { j = JSON.parse(metin); } catch { return null; } if (j?.uyg !== "kriptoIQ" || j.v !== 1 || !Array.isArray(j.trade) || !Array.isArray(j.gunluk)) return null;
  const temiz = L => L.filter(x => x && COIN.test(x.c)).map(x => Object.fromEntries(Object.entries(x).filter(([k]) => /^[a-z0-9]{1,4}$/i.test(k)).map(([k, v]) => [k, k === "c" ? v : k === "n" ? String(v ?? "").slice(0, 140) : SAY(v)]))), kod = L => (Array.isArray(L) ? L.filter(c => COIN.test(c)) : []);
  return { t: SAY(j.t), trade: temiz(j.trade).filter(x => x.g > 0 && x.a > 0), gunluk: temiz(j.gunluk).filter(x => x.g > 0 && x.x > 0), fav: kod(j.fav), kiyas: kod(j.kiyas), hesap: Object.fromEntries(["k", "r", "g", "s"].map(k => [k, String(SAY(String(j.hesap?.[k] ?? "").replace(",", ".")) ?? "")])) };
}
