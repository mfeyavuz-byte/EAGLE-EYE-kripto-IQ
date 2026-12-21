// Günlük Kırılım Adayı: dondurulmuş kural, yalnız yeni veriyle sınanır (research/ON-KAYIT-KIRILIM-ADAY.md). Kural değişmez.
import { hesapla, uyanlar } from "./motor.mjs"; import { aralik, gunEkle, gunSay } from "./sayim.mjs";
const GUN = 864e5; export const KA = { MAL: 0.003, STOP: 3, MUM: 10, HACIM: 1e7, YAS: 60, GUN: 40, ISLEM: 100 };
export const bosK = g => ({ v: 1, bas: g, g, acik: {}, kapali: [], kar: { n: 0, kaz: 0, net: 0, art: 0, eks: 0 } });
export const hac30 = (m, i = m.length - 1) => { let s = 0; for (let k = Math.max(0, i - 29); k <= i; k++) s += m[k].q; return s / 30; };
// g: bugünün başlangıcı (UTC) · gun: { coin: kapanmış günlük mumlar }. Kaçan günler sırayla işlenir.
export function isleK(D, g, gun) {
  for (let t = D.g; t < g; t += GUN) for (const [c, m] of Object.entries(gun)) {   // t: işlenen (kapanmış) günlük mum
    const i = m.findIndex(x => x.t === t); if (i < 0) continue; const a = D.acik[c];
    if (a) { const j = m.findIndex(x => x.t === a.t0); if (j < 0) { if (m[0].t > a.t0) delete D.acik[c]; continue; }
      if (i >= j) { if (i === j) { a.giris = m[j].o; a.stop = a.giris - KA.STOP * a.atr; } const cik = m[i].l <= a.stop ? (i > j ? Math.min(m[i].o, a.stop) : a.stop) : i - j >= KA.MUM - 1 ? m[i].c : null;
        if (cik != null) { const net = cik / a.giris - 1 - KA.MAL, k = D.kar; k.n++; k.net += net; if (net > 0) { k.kaz++; k.art += net; } else k.eks -= net; gunEkle(k, a.t0, net); D.kapali.unshift({ coin: c, t0: a.t0, t1: t + GUN, giris: a.giris, cikis: cik, net }); D.kapali.length = Math.min(D.kapali.length, 60); delete D.acik[c]; } } }
    if (D.acik[c] || i < KA.YAS - 1 || hac30(m, i) < KA.HACIM) continue; const G = hesapla(m.slice(0, i + 1)); if (!uyanlar(G, i).includes("KIRILIM") || !(m[i].c - KA.STOP * G.atr[i] > 0)) continue;
    D.acik[c] = { t0: t + GUN, giris: m[i].c, atr: G.atr[i], stop: m[i].c - KA.STOP * G.atr[i] };
  } D.g = Math.max(D.g, g); return D;
}
export function durumK(D) { const k = D.kar, gun = gunSay(k), o = k.n ? k.net / k.n : null, a = aralik(k), kf = k.eks ? k.art / k.eks : null; return { gun, n: k.n, acik: Object.keys(D.acik).length, ort: o, aralik: a, kf, karar: gun < KA.GUN || k.n < KA.ISLEM ? "bekliyor" : o > 0 && (kf ?? 9) >= 1.2 && a?.[0] > 0 ? "geçti" : "kaldı" }; }
