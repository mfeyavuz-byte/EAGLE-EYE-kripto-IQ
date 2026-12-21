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
// Portföy riski (saf). poz: [{ c, a: adet, px, s: stop }] · gun: coin → kapanmış günlük kapanışlar. Beta ve korelasyon son 60 günden.
const getiri = c => c.slice(1).map((x, i) => x / c[i] - 1), kov = (x, y) => { const n = x.length, a = x.reduce((s, v) => s + v, 0) / n, b = y.reduce((s, v) => s + v, 0) / n; return x.reduce((s, v, i) => s + (v - a) * (y[i] - b), 0) / n; };
export function portfoyRisk(poz, gun, N = 60) {
  const L = Object.values(poz.filter(p => p.px > 0 && p.a > 0).reduce((o, p) => { const x = (o[p.c] ??= { c: p.c, deger: 0 }); x.deger += p.px * p.a; return o; }, {})), top = L.reduce((s, x) => s + x.deger, 0); if (!top) return null;
  const r = c => { const d = gun(c); return d?.length > N ? getiri(d.slice(-N - 1)) : null; }, B = r("BTC"); let beta = 0, tahmin = 0;
  for (const x of L) { x.r = r(x.c); x.beta = x.c === "BTC" ? 1 : B && x.r ? kov(x.r, B) / kov(B, B) : null; if (x.beta == null) tahmin++; beta += x.deger * (x.beta ?? 1); }
  const kume = []; for (const x of L.filter(x => x.r)) { const k = kume.find(K => K.every(y => kov(x.r, y.r) / Math.sqrt(kov(x.r, x.r) * kov(y.r, y.r)) > 0.8)); k ? k.push(x) : kume.push([x]); }
  const stoplu = poz.filter(p => p.px > 0 && p.s > 0);
  return { top, beta: beta / top, btc10: -0.1 * beta, tahmin, stop: stoplu.reduce((s, p) => s - Math.max(0, p.px - p.s) * p.a, 0), stopsuz: poz.filter(p => p.px > 0 && !(p.s > 0)).map(p => p.c), kume: kume.filter(k => k.length > 1).map(k => ({ coin: k.map(x => x.c), pay: k.reduce((s, x) => s + x.deger, 0) / top })), buyuk: [...L].sort((a, b) => b.deger - a.deger).map(x => ({ c: x.c, pay: x.deger / top }))[0] };
}
// BTC ve ETH planı: günlük Supertrend (7. turda ölçülen kural). G: hesapla çıktısı, i: son kapanmış mum
export function trendPlani(G, i, px) { const y = G?.st?.yon?.[i], d = G?.st?.st?.[i]; if (!y || !(d > 0)) return null; let n = 1; while (i - n >= 0 && G.st.yon[i - n] === y) n++; return { yon: y, donus: d, uzak: px > 0 ? d / px - 1 : null, gun: n }; }
// Senin karnen: kapanan işlemlerden alışkanlıklar. Grup en az 5 işlem ister; stop toleransı %0,5
export function karnem(L) {
  const T = L.filter(k => k.g > 0 && k.x > 0), n = T.length; if (!n) return null; const k = x => x.x / x.g - 1, ort = v => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : null), R = T.filter(x => x.r != null), art = T.filter(x => k(x) > 0), eks = T.filter(x => k(x) <= 0), para = V => V.reduce((s, x) => s + Math.abs(x.x - x.g) * x.a, 0);
  const zs = eks.filter(x => x.s > 0 && x.s < x.g), sure = x => (x.t > 0 && x.t1 > x.t ? (x.t1 - x.t) / 864e5 : null), S = T.map(sure).filter(v => v != null);
  const G = [["BTC ve ETH", x => x.c === "BTC" || x.c === "ETH"], ["Altcoin", x => x.c !== "BTC" && x.c !== "ETH"], ["1 günden kısa", x => sure(x) != null && sure(x) < 1], ["1–7 gün", x => sure(x) >= 1 && sure(x) <= 7], ["7 günden uzun", x => sure(x) > 7], ["Stoplu", x => x.s > 0], ["Stopsuz", x => !(x.s > 0)]].map(([ad, f]) => { const v = T.filter(f); return { ad, n: v.length, ort: ort(v.map(k)) }; }).filter(x => x.n >= 5 && x.n < n).sort((a, b) => b.ort - a.ort);
  return { n, ortR: ort(R.map(x => x.r)), kf: eks.length && para(eks) ? para(art) / para(eks) : null, kazanc: ort(art.map(k)), kayip: ort(eks.map(k)), sure: ort(S), stopN: zs.length, stopUy: zs.filter(x => x.x >= x.s * 0.995).length, stopsuz: T.filter(x => !(x.s > 0)).length, erken: art.filter(x => x.h > x.g && x.x < x.h * 0.995).length, hedefli: art.filter(x => x.h > x.g).length, iyi: G.length > 1 ? G[0] : null, kotu: G.length > 1 ? G.at(-1) : null };
}
