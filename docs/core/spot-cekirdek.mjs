// Spot Çekirdek Kasa: yalnız BTC, ETH ve nakit; açığa satış ve kaldıraç yok. Kâğıt simülasyon, gerçek emir yok. Kural: research/ON-KAYIT-SPOT-CEKIRDEK.md
import { hafta } from "./cekirdek.mjs"; const GUN = 864e5;
export const SC = { BAS: 10000, COIN: ["BTC", "ETH"], ORT: [20, 65, 150, 200], PAY: 0.5, MAL: 0.0015, SINAV: 26 };
// Kapanışın üstünde olduğu ortalamaların oranı (0 … 1); geçmiş yetmezse null. c: kapanmış günlük kapanışlar
export const kademe = (c, ORT = SC.ORT) => { const n = c.length; if (n < Math.max(...ORT)) return null; return ORT.filter(k => { let s = 0; for (let i = n - k; i < n; i++) s += c[i]; return c[n - 1] > s / k; }).length / ORT.length; };
export const bosS = t => ({ v: 1, bas: t, nakit: SC.BAS, adet: {}, kad: {}, tut: null, g: null, w: null, mal: 0, olay: [], egri: [] });
export const degerS = (D, fiy) => D.nakit + SC.COIN.reduce((s, c) => s + (D.adet[c] || 0) * fiy(c), 0);
export const tutS = (D, fiy) => (D.tut ? SC.COIN.reduce((s, c) => s + D.tut[c] * fiy(c), 0) : null);
// Günde bir karar: kademe değişince ya da pazartesi hedef paya dönülür. gun: { BTC: [{ t, c }] kapanmış }. Eksik veride dokunmaz.
export function isleS(D, { t, fiy, gun }) {
  if (!SC.COIN.every(c => fiy[c] > 0 && gun[c]?.length >= 200)) return false; const p = c => fiy[c], g = Math.floor(t / GUN), w = hafta(t);
  if (!D.tut) D.tut = Object.fromEntries(SC.COIN.map(c => [c, SC.BAS * SC.PAY * (1 - SC.MAL) / p(c)]));   // kıyas: aynı gün alıp tutan
  if (D.g !== g && SC.COIN.every(c => gun[c].at(-1).t === (g - 1) * GUN)) {
    const E = degerS(D, p), L = SC.COIN.map(c => ({ c, k: kademe(gun[c].map(x => x.c)) })).filter(x => D.w !== w || x.k !== D.kad[x.c]).map(x => ({ ...x, fark: SC.PAY * x.k * E / p(x.c) - (D.adet[x.c] || 0) })).sort((a, b) => a.fark - b.fark);   // önce satış
    for (const { c, k, fark } of L) { let q = fark; if (q > 0) q = Math.min(q, Math.max(0, D.nakit) / (p(c) * (1 + SC.MAL))); const m = Math.abs(q) * p(c) * SC.MAL; D.nakit -= q * p(c) + m; D.mal += m; D.adet[c] = (D.adet[c] || 0) + q; if (D.adet[c] < 1e-12) D.adet[c] = 0; if (k !== D.kad[c]) { D.olay.unshift({ t, coin: c, once: D.kad[c] ?? null, k }); D.kad[c] = k; } }
    D.g = g; D.w = w; D.olay.length = Math.min(D.olay.length, 100);
  }
  if (!D.egri.length || t - D.egri.at(-1)[0] >= 36e5) { D.egri.push([t, +degerS(D, p).toFixed(2), +tutS(D, p).toFixed(2)]); if (D.egri.length > 2000) D.egri = D.egri.filter((_, i) => i % 2 === 0); }
  return true;
}
