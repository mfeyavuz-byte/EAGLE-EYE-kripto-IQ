// Aday Ligi: dondurulmuş süzgeç (docs/veri/suzgec.json) her yeni sinyale puan yazar; "Seçilmiş" ve kalanlar ayrı sayılır.
// Yalnız etiket: sinyali silmez, kâğıt kasaya karışmaz. Karar şartı research/ON-KAYIT-TUR8.md
import { hesapla } from "./motor.mjs"; import { gunBaglam, ozellik, puanla, nedenler } from "./suzgec.mjs"; import { aralik, gunEkle, gunSay } from "./sayim.mjs"; import { hac30 } from "./kirilim-aday.mjs";
// Puan yalnız ayırma gücü görülen zaman dilimlerinde kullanılır (8. tur: günlük ve 4 saat ayırdı, 1 saat ters çalıştı). UZAK: geçmiş puanların en alt %40'ı
export const PUANLI = ["1d", "4h"], UZAK = 40;
export const uzakMi = a => PUANLI.includes(a?.tf) && a.pyz != null && a.pyz < UZAK;
export const NOBET_GUN = 40, LIG_GUN = 60, BEKLE = 9e4, GEC = 9e5; const GUN = 864e5;
// Yeni model = yeni lig; eskisi saklanır
// Puan hesabının sürümü: hesap değişirse lig ve yarış sıfırdan başlar (2: bağlam bütün likit evrenden)
export const PUAN_SR = 2, ligAd = SZ => `${SZ.tarih}/${PUAN_SR}`;
export function ligKur(D, SZ) { if (!SZ?.tarih) return; D.ligG = SZ.gecen || []; const ad = ligAd(SZ); if (D.ligV === ad) return; if (D.lig && Object.keys(D.lig).length) (D.ligEski ??= {})[D.ligV] = D.lig; D.lig = {}; D.ligV = ad; for (const a of D.acik) for (const k of ["sec", "p", "pyz", "arti", "eksi", "mv", "yr", "nb"]) delete a[k]; }
// v: { simdi, izlenen: [coin], al: (coin, tf) → mumlar, evren: { g: gün başı, D: { coin: kapanmış günlük mumlar } }, ilk: { coin: ilk mum zamanı } }. Piyasa bağlamı ölçümdeki evrenden kurulur: 30 günlük ort. hacim ≥ 10 Mn$, ≥ 60 gün. Aynı anda çıkan sinyaller sayılabilsin diye kapanıştan 90 sn sonra, bir kez puanlar; 15 dakikayı geçen puansız kalır.
export function puanVer(D, SZ, v, SN = null) {
  const L = D.acik.filter(a => a.sec == null && SZ?.model?.[a.tf] && v.simdi - a.t0 >= BEKLE && v.simdi - a.t0 < GEC), B = new Map(), o = []; if (!L.length) return o;
  for (const a of L) {
    const M = SZ.model[a.tf], g = Math.floor(a.t0 / GUN) * GUN; let b = B.get(g);
    if (!b) { if (v.evren?.g !== g) continue; const G = {}, ev = new Set(); for (const [c, d] of Object.entries(v.evren.D)) if (d.at(-1)?.t === g - GUN) { const ic = d.length >= 60 && hac30(d) >= 1e7; if (ic) ev.add(c); if (ic || c === "BTC") G[c] = d.slice(-200); } b = gunBaglam(G); b.izl = v.izlenen.filter(c => ev.has(c)); for (const c in b.coin) if (v.ilk?.[c]) b.coin[c].yas = Math.round((g - v.ilk[c]) / GUN); B.set(g, b); }
    const z = b.coin[a.coin]; if (!z || !b.izl.includes(a.coin) || !Number.isFinite(b.btcUzak)) continue;   // modelin öğrendiği evrenin dışı
    const d = v.al(a.coin, a.tf) || [], i = d.findIndex(m => m.t === a.t); if (i < 210) continue;
    const es = new Set(D.acik.filter(x => x.tf === a.tf && x.t0 === a.t0 && b.izl.includes(x.coin)).map(x => x.coin)).size, x = ozellik(hesapla(d.slice(0, i + 1)), i, a.kurulum, a.coin, b, es / b.izl.length), p = puanla(M, x), n = nedenler(M, x);
    Object.assign(a, { p: +p.toFixed(4), pyz: Math.max(0, M.yuzde.filter(e => e <= p).length - 1) * 5, sec: p > M.esik, arti: n.arti, eksi: n.eksi, mv: ligAd(SZ) }); const N = SN && PUANLI.includes(a.tf) ? SN.model?.[a.tf] : null; if (N) a.nb = { v: ligAd(SN), sec: puanla(N, x) > N.esik }; o.push(a);
  } return o;
}
const yazL = (L, k, a, net) => { const x = (L[k] ??= { n: 0, kaz: 0, net: 0 }); x.n++; if (net > 0) x.kaz++; x.net += net; gunEkle(x, a.t0, net); };
// Süzgeç Nöbeti (research/ON-KAYIT-NOBET.md): SN = üç ayda bir gelen aday model. Aynı sinyallerde iki modelin ayırma gücü karşılaştırılır.
export function nobetKur(D, SZ, SN) { const ad = SN?.tarih && SZ?.tarih && SN.tarih !== SZ.tarih ? ligAd(SN) : null; if (!ad) { delete D.nobet; return null; } if (D.nobet?.v !== ad || D.nobet.asil !== ligAd(SZ)) D.nobet = { v: ad, asil: ligAd(SZ), lig: {} }; return SN; }
export function nobetDurum(D) { const L = D?.nobet?.lig || {}, g = k => { const s = L[k + "|1"], d = L[k + "|0"]; return { gun: gunSay(s), guc: s?.n && d?.n ? s.net / s.n - d.net / d.n : null }; }, a = g("a"), n = g("n"), gun = Math.min(a.gun, n.gun); return { gun, asil: a.guc, aday: n.guc, karar: gun < NOBET_GUN || a.guc == null || n.guc == null ? "bekliyor" : n.guc > 0 && n.guc > a.guc ? "aday" : "asıl" }; }
export function ligYaz(D, a, net) { if (a.nb && a.sec != null && D.nobet?.v === a.nb.v && D.nobet.asil === a.mv) { yazL(D.nobet.lig, `a|${a.sec ? 1 : 0}`, a, net); yazL(D.nobet.lig, `n|${a.nb.sec ? 1 : 0}`, a, net); }
  if (a.sec == null || a.mv !== D.ligV) return; yazL((D.lig ??= {}), `${a.tf}|${a.sec ? 1 : 0}`, a, net); }
export function ligDurum(D, tf) { const s = D?.lig?.[tf + "|1"], k = D?.lig?.[tf + "|0"], so = s?.n ? s.net / s.n : null, ko = k?.n ? k.net / k.n : null, a = aralik(s), gun = gunSay(s); return { gun, n: s?.n || 0, kn: k?.n || 0, sec: so, kalan: ko, aralik: a, karar: gun < LIG_GUN ? "bekliyor" : so > 0 && ko != null && so > ko && a?.[0] > 0 ? "geçti" : "kaldı" }; }
// Günün en iyisi: aynı UTC gününde açılmış seçilmişlerden en yüksek yüzdelikliler
export const gununEnIyisi = (acik, simdi, n = 2) => acik.filter(a => a.sec && Math.floor(a.t0 / GUN) === Math.floor(simdi / GUN)).sort((a, b) => b.pyz - a.pyz || b.p - a.p).slice(0, n);
