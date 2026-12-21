// Aday Ligi: dondurulmuş süzgeç (docs/veri/suzgec.json) her yeni sinyale puan yazar; "Seçilmiş" ve kalanlar ayrı sayılır.
// Yalnız etiket: sinyali silmez, kâğıt kasaya karışmaz. Karar şartı research/ON-KAYIT-TUR8.md
import { hesapla } from "./motor.mjs"; import { gunBaglam, ozellik, puanla, nedenler } from "./suzgec.mjs"; import { aralik, gunEkle, gunSay } from "./sayim.mjs";
// Puan yalnız ayırma gücü görülen zaman dilimlerinde kullanılır (8. tur: günlük ve 4 saat ayırdı, 1 saat ters çalıştı). UZAK: geçmiş puanların en alt %40'ı
export const PUANLI = ["1d", "4h"], UZAK = 40;
export const uzakMi = a => PUANLI.includes(a?.tf) && a.pyz != null && a.pyz < UZAK;
export const LIG_GUN = 60, BEKLE = 9e4, GEC = 9e5; const GUN = 864e5;
// Yeni model = yeni lig; eskisi saklanır
export function ligKur(D, SZ) { if (!SZ?.tarih) return; D.ligG = SZ.gecen || []; if (D.ligV === SZ.tarih) return; if (D.lig && Object.keys(D.lig).length) (D.ligEski ??= {})[D.ligV] = D.lig; D.lig = {}; D.ligV = SZ.tarih; for (const a of D.acik) delete a.sec; }
// v: { simdi, coinler: [coin], al: (coin, tf) → mumlar, ilk: { coin: ilk mum zamanı } }. Aynı anda çıkan sinyaller sayılabilsin diye kapanıştan 90 sn sonra, bir kez puanlar; 15 dakikayı geçen puansız kalır.
export function puanVer(D, SZ, v) {
  const L = D.acik.filter(a => a.sec == null && SZ?.model?.[a.tf] && v.simdi - a.t0 >= BEKLE && v.simdi - a.t0 < GEC), B = new Map(), o = []; if (!L.length) return o;
  for (const a of L) {
    const M = SZ.model[a.tf], g = Math.floor(a.t0 / GUN) * GUN; let b = B.get(g);
    if (!b) { const G = {}; for (const c of v.coinler) { const d = (v.al(c, "1d") || []).filter(m => m.t < g && m.kapali); if (d.at(-1)?.t === g - GUN) G[c] = d.slice(-200); } b = gunBaglam(G); for (const c in b.coin) if (v.ilk?.[c]) b.coin[c].yas = Math.round((g - v.ilk[c]) / GUN); B.set(g, b); }
    const z = b.coin[a.coin]; if (!z || z.hac < 1e7 || z.yas < 60 || !Number.isFinite(b.btcUzak)) continue;   // modelin öğrendiği evrenin dışı
    const d = v.al(a.coin, a.tf) || [], i = d.findIndex(m => m.t === a.t); if (i < 210) continue;
    const es = new Set(D.acik.filter(x => x.tf === a.tf && x.t0 === a.t0).map(x => x.coin)).size, x = ozellik(hesapla(d.slice(0, i + 1)), i, a.kurulum, a.coin, b, es / v.coinler.length), p = puanla(M, x), n = nedenler(M, x);
    Object.assign(a, { p: +p.toFixed(4), pyz: Math.max(0, M.yuzde.filter(e => e <= p).length - 1) * 5, sec: p > M.esik, arti: n.arti, eksi: n.eksi, mv: SZ.tarih }); o.push(a);
  } return o;
}
export function ligYaz(D, a, net) { if (a.sec == null || a.mv !== D.ligV) return; const x = ((D.lig ??= {})[`${a.tf}|${a.sec ? 1 : 0}`] ??= { n: 0, kaz: 0, net: 0 }); x.n++; if (net > 0) x.kaz++; x.net += net; gunEkle(x, a.t0, net); }
export function ligDurum(D, tf) { const s = D?.lig?.[tf + "|1"], k = D?.lig?.[tf + "|0"], so = s?.n ? s.net / s.n : null, ko = k?.n ? k.net / k.n : null, a = aralik(s), gun = gunSay(s); return { gun, n: s?.n || 0, kn: k?.n || 0, sec: so, kalan: ko, aralik: a, karar: gun < LIG_GUN ? "bekliyor" : so > 0 && ko != null && so > ko && a?.[0] > 0 ? "geçti" : "kaldı" }; }
// Günün en iyisi: aynı UTC gününde açılmış seçilmişlerden en yüksek yüzdelikliler
export const gununEnIyisi = (acik, simdi, n = 2) => acik.filter(a => a.sec && Math.floor(a.t0 / GUN) === Math.floor(simdi / GUN)).sort((a, b) => b.pyz - a.pyz || b.p - a.p).slice(0, n);
