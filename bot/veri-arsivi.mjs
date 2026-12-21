// Veri arşivi: saatlik piyasa yapısı. Satır: { t, fng, c: { COIN: [fiyat, spread (baz puan), alış derinliği $, satış derinliği $, funding, açık pozisyon $, uzun tasfiye $, kısa tasfiye $] } }. Bilinmeyen değer null; tasfiye 0 = bakıldı, yok.
const S = (v, n = 6) => (Number.isFinite(v) ? +v.toPrecision(n) : null);
export const arsivSatiri = ({ t, coinler, px, sp, der, fund, oi, lik, fng }) => ({ t, fng: S(fng), c: Object.fromEntries(coinler.map(c => [c, [S(px(c), 7), S(sp(c) * 1e4, 4), S(der?.[c]?.b2, 4), S(der?.[c]?.a2, 4), S(fund?.[c], 4), fund?.[c] != null ? S(oi?.[c], 5) : null, S(lik?.[c]?.uzun, 5), S(lik?.[c]?.kisa, 5)]])) });
// OKX tasfiyeleri [bas, son): kontrat × kontrat büyüklüğü × fiyat = dolar. Bir sayfa 100 kayıt; coin başına en çok 10 sayfa, sığmazsa o coin null kalır (eksik veri 0 gibi görünmesin).
let KV = null;
export async function okxLik(L, bas, son, js, bekle = 120) {
  KV ??= Object.fromEntries(((await js("https://www.okx.com/api/v5/public/instruments?instType=SWAP")).data || []).filter(x => x.ctValCcy && x.instId.endsWith("-USDT-SWAP")).map(x => [x.instId.slice(0, -10), +x.ctVal * (+x.ctMult || 1)])); const o = {};
  for (const c of L) { if (!KV[c]) continue; const y = { uzun: 0, kisa: 0 }; let sonra = son, tam = false; try { for (let k = 0; k < 10 && !tam; k++) { const D = ((await js(`https://www.okx.com/api/v5/public/liquidation-orders?instType=SWAP&state=filled&instFamily=${c}-USDT&after=${sonra}`)).data || []).flatMap(x => x.details || []); for (const d of D) if (+d.ts >= bas && +d.ts < sonra) y[d.posSide === "long" ? "uzun" : "kisa"] += +d.sz * KV[c] * +d.bkPx; const enEski = Math.min(...D.map(d => +d.ts)); tam = D.length < 100 || enEski < bas; if (!tam && !(enEski < sonra)) break; sonra = enEski; await new Promise(r => setTimeout(r, bekle)); } } catch {} if (tam) o[c] = y; }
  return o;
}
// Bitmiş günlerin satırları: { bas: ilk satır, gunler: { "2026-12-21": [satır, …] } }. Bozuk satır atlanır, aynı saat bir kez sayılır.
export function gunlereBol(metin, simdi) { const M = new Map(); for (const l of metin.split("\n")) { if (!l) continue; try { const x = JSON.parse(l); if (x.t > 0) M.set(x.t, l); } catch {} } const T = [...M.keys()].sort((a, b) => a - b), bugun = new Date(simdi).toISOString().slice(0, 10), g = {}; for (const t of T) { const d = new Date(t).toISOString().slice(0, 10); if (d < bugun) (g[d] ??= []).push(M.get(t)); } return { bas: T[0] ?? null, saat: T.length, gunler: g }; }
// Dünkü boş saatler; arşivin başladığı gün sayılmaz
export const bosSaat = (b, simdi) => { const g = new Date(simdi - 864e5).toISOString().slice(0, 10); return b.bas == null || b.bas > Date.parse(g) ? null : { g, eksik: 24 - (b.gunler[g]?.length || 0) }; };
