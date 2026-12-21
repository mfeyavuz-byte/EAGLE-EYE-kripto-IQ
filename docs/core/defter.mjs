// Sinyal defteri + canlı karne + kâğıt kasa — saf. Kural ölçümle aynı: sinyal mumu kapanır, sonraki açılıştan giriş, HEDEF çıkışı, maliyet %0,30.
// Yeniden başlamaya dayanıklı: her coin|tf için son işlenen mum tutulur, aradaki kapanışlar sırayla işlenir.
import { ligYaz, uzakMi, PUAN_SR } from "./aday.mjs";
import { hesapla, uyanlar, yurut, plan, kademeli, KANIT, SURUM } from "./motor.mjs";
import { GEREK_GUN, gunEkle, gunSay, gunKur } from "./sayim.mjs";
import { TF_MS } from "./veri.mjs";
import { ETIKET } from "./etiket.mjs";
// İşlem otopsisi: kaybeden işlem neden kaybetti (çıkıştan 3 mum sonra yazılır). stopavi = stop çıktıktan sonraki 3 mumda fiyat girişin üstüne döndü.
export const OTOPSI = { stopavi: "Stop avı", sure: "Süre doldu, hareket gelmedi", karsi: "Piyasa ters gitti" };
export function otopsi(k, G, j) { const N = []; if ((k.neden === "stop" || k.neden === "iz") && [1, 2, 3].some(d => G.c[j + d] > k.giris)) N.push("stopavi"); for (const e of k.et || []) if (ETIKET[e]?.[1] < 0) N.push(e); if (k.neden === "süre") N.push("sure"); if (!N.length) N.push("karsi"); return N; }
export const MALIYET = 0.003, KASA = { BAS: 10000, PAY: 0.05, ENCOK: 15, TF: ["4h", "1d"] };
export const bos = t => ({ v: 1, bas: t, son: {}, acik: [], kapali: [], karne: {}, golge: {}, etiket: {}, kasa: { nakit: KASA.BAS, poz: [], islem: 0, egri: [] } });

const say = (T, k, net, R) => { const x = (T[k] ??= { n: 0, kaz: 0, net: 0, R: 0 }); x.n++; if (net > 0) x.kaz++; x.net += net; x.R += R; return x; };
function kasaAl(D, a) { const K = D.kasa; if (!KASA.TF.includes(a.tf) || K.poz.length >= KASA.ENCOK || K.poz.some(p => p.coin === a.coin)) return;
  // korelasyon sınırı: aynı kümeden (r > 0,8) en çok 2 pozisyon
  if (typeof D.kor === "function" && K.poz.filter(p => (D.kor(a.coin, p.coin) ?? 0) > 0.8).length >= 2) return;
  // ≥ 30 ayrı günden sonra ¼ Kelly (eksi karnede 0 → alınmaz) · art arda 5 kayıpta pay yarıya iner
  const x = D.karne[`${a.tf}|${a.kurulum}`], pay = (gunSay(x) >= GEREK_GUN ? kelly(x) : KASA.PAY) * (K.seri >= 5 ? 0.5 : 1); if (!pay) return;
  const deger = K.nakit + K.poz.reduce((s, p) => s + p.tutar, 0), hf = Math.floor((a.t0 + 3 * 864e5) / 6048e5);
  // haftalık fren: kasa bu hafta −%8'e indiyse hafta bitene kadar yeni alım yok
  if (K.hafta?.w !== hf) K.hafta = { w: hf, bas: deger }; if (deger / K.hafta.bas - 1 <= -0.08) return;
  // toplam açık risk (giriş → stop) kasanın %6'sını aşamaz
  const risk = p => p.tutar * Math.max(0, p.giris - p.stop) / p.giris, kalan = deger * 0.06 - K.poz.reduce((s, p) => s + risk(p), 0), birim = Math.max(1e-9, (a.giris - a.stop) / a.giris);
  const tutar = Math.min(K.nakit, deger * pay, kalan / birim); if (!(tutar >= 10)) return; K.nakit -= tutar; K.poz.push({ id: a.id, coin: a.coin, tf: a.tf, kurulum: a.kurulum, t: a.t0, giris: a.giris, stop: a.stop, hedef: a.hedef, tutar }); }
function kasaKapat(D, id, net) { for (const K of kasalar(D)) kapatK(K, id, net); }
function kapatK(K, id, net) { const i = K.poz.findIndex(p => p.id === id); if (i < 0) return; K.nakit += K.poz[i].tutar * (1 + net); K.islem++; K.seri = net > 0 ? 0 : (K.seri || 0) + 1; K.poz.splice(i, 1); }

export function isle(D, coin, tf, seri, etiketci = null) {
  const m = seri.at(-1)?.kapali ? seri : seri.slice(0, -1), ac = [], kap = [], anahtar = `${coin}|${tf}`; if (m.length < 2) return { ac, kap };
  const ik = m.length - 1, once = D.son[anahtar]; if (once >= m[ik].t) return { ac, kap };
  if (once == null) { D.son[anahtar] = m[ik].t; (D.ilkM ??= {})[anahtar] = m[ik].t; return { ac, kap }; }   // ilk görülen coin: geriye dönük giriş yok
  const G = hesapla(m), yer = new Map(m.map((x, i) => [x.t, i]));
  const kapat = i => { for (const a of D.acik.filter(a => a.coin === coin && a.tf === tf)) {
    const g = yer.get(a.t0), sil = () => { D.acik.splice(D.acik.indexOf(a), 1); };
    if (g == null) { if (a.t0 < m[0].t) { sil(); kasaKapat(D, a.id, 0); } continue; }   // geçmişi kaybolan işlem karneye girmez
    if (a.giris !== m[g].o) { Object.assign(a, plan(m[g].o, a.atr)); for (const K of kasalar(D)) { const p = K.poz.find(p => p.id === a.id); if (p) Object.assign(p, { giris: a.giris, stop: a.stop, hedef: a.hedef }); } }
    const r = yurut(G, g, a.atr, "HEDEF"); if (!r || r.j > i) continue;
    const net = r.getiri - MALIYET; sil(); yarisKarar(D, a); kasaKapat(D, a.id, net);
    const k = { ...a, cikis: r.cikis, t1: m[r.j].t + TF_MS[tf], neden: r.neden, net, R: r.R }; D.kapali.unshift(k); kap.push(k); if (D.kapali.length > 400) (D.arsivBek ??= []).push(...D.kapali.splice(400));   // taşan kayıt silinmez: bot aylık arşive yazar
    if ((a.sr ?? 1) !== SURUM) continue; ligYaz(D, a, net); const kn = say(D.karne, `${tf}|${a.kurulum}`, net, r.R); gunEkle(kn, a.t0, net); if (a.mal != null) { kn.gn = (kn.gn || 0) + 1; kn.gt = (kn.gt || 0) + r.getiri - a.mal; } for (const e of a.et || []) say(D.etiket, `${e}|1`, net, r.R); for (const e of a.etyok || []) say(D.etiket, `${e}|0`, net, r.R);
  } };
  let bas = m.findIndex(x => x.t > once); if (bas < 0) bas = ik;
  for (let i = bas; i <= ik; i++) {
    kapat(i);
    for (const k of uyanlar(G, i)) {
      if (D.acik.some(a => a.coin === coin && a.tf === tf && a.kurulum === k)) continue;
      const t0 = G.t[i] + TF_MS[tf], giris = i < ik ? G.o[i + 1] : seri[i + 1]?.o ?? G.c[i]; if (i < ik && G.t[i + 1] !== t0) continue;
      const a = { id: `${coin}|${tf}|${k}|${G.t[i]}`, coin, tf, kurulum: k, kanit: KANIT.has(`${tf}|${k}`), t: G.t[i], t0, atr: G.atr[i], sr: SURUM, ...plan(giris, G.atr[i]) }; if (!(a.stop > 0)) continue;
      if (etiketci) { const e = etiketci(G, i, a); a.et = e.var; a.etyok = e.yok; }
      D.acik.push(a); kasaAl(D, a); ac.push(a);
    }
  }
  // kademeli kâr alma gölgesi: sonuçlanınca bir kez yazılır (gerçek çıkış değişmez)
  D.golge ??= {}; for (const k of D.kapali) { if (k.coin !== coin || k.tf !== tf || k.g !== undefined) continue; const g = yer.get(k.t0); if (g == null) { k.g = null; continue; } const r = kademeli(G, g, k.atr); if (!r || r.j > ik) continue; k.g = r.getiri - MALIYET; say(D.golge, `${tf}|${k.kurulum}`, k.g, 0); }
  for (const k of D.kapali) { if (k.coin !== coin || k.tf !== tf || k.oto !== undefined || k.net > 0) continue; const j = yer.get(k.t1 - TF_MS[tf]); if (j == null) { k.oto = null; continue; } if (j + 3 > ik) continue; k.oto = otopsi(k, G, j); }
  D.son[anahtar] = m[ik].t;
  return { ac, kap };
}
// Puan yarışı: aynı gün başlayan iki kasa. A her sinyale girer, B düşük puanlıya girmez; tek fark budur. Puan gelince (en geç 5 dk) aynı giriş fiyatıyla karar verilir.
const kasalar = D => [D.kasa, D.yaris?.A, D.yaris?.B].filter(Boolean);
export const bosYaris = t => { const k = () => ({ nakit: KASA.BAS, poz: [], islem: 0, egri: [] }); return { v: PUAN_SR, bas: t, elenen: 0, A: k(), B: k() }; };
function yarisKarar(D, a) { const Y = D.yaris; if (!Y || a.yr || a.t0 < Y.bas || !KASA.TF.includes(a.tf)) return; a.yr = 1; const al = K => kasaAl({ kasa: K, karne: D.karne, kor: D.kor }, a); al(Y.A); if (uzakMi(a)) Y.elenen++; else al(Y.B); }
export function yarisIsle(D, simdi) { for (const a of D.acik) if (a.sec != null || simdi - a.t0 >= 3e5) yarisKarar(D, a); }
export function kasaDeger(D, fiyat) { return D.kasa.nakit + D.kasa.poz.reduce((s, p) => s + p.tutar * (fiyat(p.coin) > 0 ? fiyat(p.coin) / p.giris : 1), 0); }
// ¼ Kelly (tavan %5): yalnız ≥ 30 ayrı günlü ve artıda olan kurulumda
export function kelly(x) { if (gunSay(x) < GEREK_GUN || x.net <= 0) return 0; const p = x.kaz / x.n, b = 1.5; return Math.max(0, Math.min(0.05, (p - (1 - p) / b) / 4)); }
export { kasaAl as _kasaAl };
// Evren dışı coinin (ör. tokenize hisse) kayıtlarını karne sayılarından geri alıp siler; kasa hareketine dokunmaz. Kaç kayıt silindiğini döndürür.
export function ayikla(D, disari) {
  const al = (o, k, net, R) => { const x = o?.[k]; if (!x) return; x.n--; if (net > 0) x.kaz--; x.net -= net; x.R -= R; if (x.n <= 0) delete o[k]; }, n = D.acik.length + D.kapali.length;
  D.kapali = D.kapali.filter(k => { if (!disari(k.coin)) return true; const a = `${k.tf}|${k.kurulum}`; al(D.karne, a, k.net, k.R); for (const e of k.et || []) al(D.etiket, `${e}|1`, k.net, k.R); for (const e of k.etyok || []) al(D.etiket, `${e}|0`, k.net, k.R); if (k.g != null) al(D.golge, a, k.g, 0); return false; });
  if (n !== D.acik.length + D.kapali.length) { for (const k in D.karne) delete D.karne[k].gl; gunKur(D); }
  D.acik = D.acik.filter(a => !disari(a.coin)); for (const k in D.son) if (disari(k.split("|")[0])) delete D.son[k];
  return n - D.acik.length - D.kapali.length;
}
