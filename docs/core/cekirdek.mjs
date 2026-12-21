// Çekirdek kâğıt kasa: BTC + ETH trendi (yarı) + BTC + ETH funding geliri (yarı) — saf simülasyon; gerçek emir yok.
// Kurallar sabittir: research/ON-KAYIT-CEKIRDEK.md. Değişiklik = yeni ön kayıt, yeni kasa.
const GUN = 864e5;
export const C = { BAS: 10000, COIN: ["BTC", "ETH"], KISA: 28, UZUN: 90, PAY: 0.25, BOL: 1.5, M_TREND: 0.001, M_FON: 0.0025, SINAV: 26 };
// vol: B kasasında yıllık oynaklık hedefi (null = A kasası, sabit pay)
export const HEDEF_VOL = 0.4;
export const bosC = (t, vol = null) => ({ v: 1, bas: t, vol, E: C.BAS, t: null, g: null, w: null, fonT: t, son: {}, trend: {}, fon: {}, kar: { trend: 0, fon: 0, mal: 0 }, olay: [], egri: [] });
// 28 ve 90 günlük getirinin ikisi de artıysa uzun, ikisi de eksiyse kısa, karışıksa nakit (c: kapanmış günlük kapanışlar)
export const trendYon = c => { const n = c.length - 1; if (n < C.UZUN) return null; const a = c[n] / c[n - C.KISA] - 1, b = c[n] / c[n - C.UZUN] - 1; return a > 0 && b > 0 ? 1 : a < 0 && b < 0 ? -1 : 0; };
// Son 30 günün yıllık oynaklığı ve B kasasının pay çarpanı (en çok 1: kaldıraç yok)
export const oynaklik = c => { const r = c.slice(-31).map((x, i, a) => (i ? Math.log(x / a[i - 1]) : null)).slice(1), o = r.reduce((s, x) => s + x, 0) / r.length; return Math.sqrt(r.reduce((s, x) => s + (x - o) ** 2, 0) / (r.length - 1) * 365); };
export const volCarpan = (vol, c) => (vol ? Math.min(1, vol / Math.max(0.01, oynaklik(c))) : 1);
export const hafta = t => Math.floor((t + 3 * GUN) / (7 * GUN));   // pazartesi 00:00 UTC
// veri: { t, fiy: {BTC: {s: spot, v: vadeli}}, gun: {BTC: [{t, c}] kapanmış}, fon: {BTC: [[zaman, oran]] artan} }. Eksik veri → dokunmaz, false.
export function isleC(D, { t, fiy, gun, fon }) {
  if (!C.COIN.every(c => fiy[c]?.s > 0 && fiy[c]?.v > 0 && gun[c]?.length > C.UZUN && fon[c]?.length)) return false;
  const kar = (ad, x) => { D.E += x; D.kar[ad] += x; };
  // 1) fiyat değişimi · 2) o arada işleyen funding (uzun öder, kısa alır)
  for (const c of C.COIN) { const o = D.son[c], q = D.trend[c]?.q || 0, f = D.fon[c]?.q || 0; if (o) { kar("trend", q * (fiy[c].v - o.v)); kar("fon", f * (fiy[c].s - o.s - (fiy[c].v - o.v))); }
    for (const [z, r] of fon[c]) if (z > D.fonT && z <= t) { kar("trend", -q * fiy[c].v * r); kar("fon", f * fiy[c].v * r); } D.son[c] = { s: fiy[c].s, v: fiy[c].v }; }
  D.fonT = Math.max(D.fonT, t); D.t = t;
  // 3) gün dönünce karar: dünkü kapanış hazır olmalı
  const g = Math.floor(t / GUN), w = hafta(t);
  if (D.g !== g && C.COIN.every(c => gun[c].at(-1).t === (g - 1) * GUN)) {
    const yeniHafta = D.w !== w, E = D.E;
    for (const c of C.COIN) {
      const p = fiy[c], y = trendYon(gun[c].map(x => x.c)), o = D.trend[c] || { yon: 0, q: 0 };
      if (y !== o.yon || yeniHafta) { const q = y * C.PAY * volCarpan(D.vol, gun[c].map(x => x.c)) * E / p.v; kar("mal", -Math.abs(q - o.q) * p.v * C.M_TREND); if (y !== o.yon) D.olay.unshift({ t, coin: c, ad: "trend", yon: y }); D.trend[c] = { yon: y, q, t: y === o.yon ? o.t : t, giris: y === o.yon ? o.giris : p.v }; }
      const L = fon[c].filter(x => x[0] > t - 7 * GUN && x[0] <= t);
      if (yeniHafta && L.length >= 15) { const f7 = L.reduce((s, x) => s + x[1], 0), ac = f7 > 0, k = D.fon[c] || { q: 0 }, q = ac ? C.PAY * E / C.BOL / p.s : 0; kar("mal", -Math.abs(q - k.q) * p.s * C.M_FON); if (ac !== k.q > 0) D.olay.unshift({ t, coin: c, ad: "fon", yon: ac ? 1 : 0 }); D.fon[c] = { q, yil: f7 / 7 * 365, t: ac === k.q > 0 ? k.t : t }; }
    }
    D.g = g; D.w = w; D.olay.length = Math.min(D.olay.length, 100);
  }
  if (!D.egri.length || t - D.egri.at(-1)[0] >= 36e5) { D.egri.push([t, +D.E.toFixed(2)]); if (D.egri.length > 2000) D.egri = D.egri.filter((_, i) => i % 2 === 0); }
  return true;
}
