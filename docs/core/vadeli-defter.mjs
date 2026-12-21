// Kaldıraçlı kâğıt kasa + ayrı karne (uzun ve kısa) — saf simülasyon; gerçek emir yok. Spot deftere dokunmaz.
import { hesapla, SURUM } from "./motor.mjs";
import { GEREK_GUN, gunEkle, gunSay } from "./sayim.mjs";
import { TF_MS } from "./veri.mjs";
import { V, uyanlarV, planV, yurutV, kaldirac, tasfiye, netV } from "./vadeli.mjs";
export const VTF = ["1h", "4h", "1d"], KASA_TF = ["4h", "1d"], SEKIZ = 288e5;
export const bosV = t => ({ v: 1, bas: t, son: {}, fund: {}, slot: Math.floor(t / SEKIZ), acik: [], kapali: [], karne: {}, kasa: { E: V.BAS, poz: [], islem: 0, tas: 0, fon: 0, egri: [] } });
const top = x => x.reduce((a, b) => a + b, 0);

// Funding 8 saatte bir işler: uzun öder, kısa alır (oran eksiyse tersi). Bot kapalıyken geçen dilimler son oranla sayılır.
export function fonla(D, fund, simdi) {
  for (const c in fund) if (Number.isFinite(fund[c])) D.fund[c] = fund[c];
  for (const s = Math.floor(simdi / SEKIZ); D.slot < s;) { D.slot++; for (const a of D.acik) if (a.t0 < D.slot * SEKIZ) a.fon += D.fund[a.coin] || 0; }
}
export const riskPay = K => V.RISK * (K.seri >= 5 ? 0.5 : 1);
// Kasaya alır ya da almama nedenini döndürür (ekranda "neden açılmadı")
function al(D, a, kor) {
  const K = D.kasa, P = K.poz, x = D.karne[`${a.tf}|${a.kurulum}`], d = a.d, f = D.fund[a.coin] || 0, gun = Math.floor(a.t0 / 864e5), haf = Math.floor((a.t0 + 3 * 864e5) / 6048e5);
  if (K.gun?.g !== gun) K.gun = { g: gun, bas: K.E }; if (K.hafta?.w !== haf) K.hafta = { w: haf, bas: K.E };
  if (!KASA_TF.includes(a.tf)) return "1 saatlik sinyal yalnız ölçülür"; if (a.L < 1) return "stop çok geniş (kaldıraç 1x altı)"; if (K.E <= 0) return "kasa boş"; if (P.length >= V.ENCOK) return `en çok ${V.ENCOK} pozisyon dolu`;
  if (P.some(p => p.coin === a.coin)) return "bu coinde pozisyon var"; if (a.yon * f > V.FUND) return "funding kalabalık yönde"; if (gunSay(x) >= GEREK_GUN && x.net <= 0) return "kurulumun karnesi eksi";
  if (K.E / K.gun.bas - 1 <= V.GUN) return "günlük zarar freni"; if (K.E / K.hafta.bas - 1 <= V.HAFTA) return "haftalık zarar freni";
  if (kor && P.filter(p => p.yon === a.yon && (kor(a.coin, p.coin) ?? 0) > 0.8).length >= 2) return "aynı kümede 2 pozisyon var";
  const nom = Math.min(riskPay(K) * K.E / d, V.HESAP * K.E - top(P.map(p => p.nom)), (V.TEMINAT * K.E - top(P.map(p => p.nom / p.L))) * a.L, (V.TOPRISK * K.E - top(P.map(p => p.nom * p.d))) / d);
  if (!(nom >= 10)) return "risk ya da teminat sınırı dolu"; P.push({ id: a.id, coin: a.coin, tf: a.tf, kurulum: a.kurulum, yon: a.yon, t: a.t0, giris: a.giris, stop: a.stop, hedef: a.hedef, d, L: a.L, liq: a.liq, nom });
}
function kapa(D, id, s, fon) { const K = D.kasa, i = K.poz.findIndex(p => p.id === id); if (i < 0) return; const p = K.poz.splice(i, 1)[0]; K.E += p.nom * s.net; K.fon += p.nom * -p.yon * fon; K.islem++; if (s.tasfiye) K.tas++; K.seri = s.net > 0 ? 0 : (K.seri || 0) + 1; }

// Bu mumda vadeli fiyat gerekiyor mu: açık kayıt var ya da yeni sinyal çıkıyor (gereksiz istek atılmaz)
export function vadeliGerek(D, coin, tf, seri) {
  if (!VTF.includes(tf) || D.baz?.[coin] == null) return false; const m = seri.at(-1)?.kapali ? seri : seri.slice(0, -1), once = D.son[`${coin}|${tf}`]; if (once == null || !m.length || once >= m.at(-1).t) return false;
  if (D.acik.some(a => a.coin === coin && a.tf === tf)) return true; const G = hesapla(m); for (let i = m.length - 1; i >= 0 && m[i].t > once; i--) if (uyanlarV(G, i).length) return true; return false;
}
// Sinyal spot mumdan (TradingView ve ölçümle aynı), giriş/stop/hedef/tasfiye vadeli mumdan (vs). vs yoksa spot fiyatla yürür.
export function isleV(D, coin, tf, seri, kor = null, vs = null) {
  if (!VTF.includes(tf)) return; const m = seri.at(-1)?.kapali ? seri : seri.slice(0, -1), ik = m.length - 1, ad = `${coin}|${tf}`; if (ik < 1) return;
  const once = D.son[ad]; if (once >= m[ik].t) return; if (once == null) { D.son[ad] = m[ik].t; return; }
  const G = hesapla(m), e = vs?.length ? vs.filter(x => x.kapali) : m, yer = new Map(e.map((x, i) => [x.t, i])), Y = vs?.length ? { o: e.map(x => x.o), h: e.map(x => x.h), l: e.map(x => x.l), c: e.map(x => x.c) } : G, acilis = vs?.length ? new Map(vs.map(x => [x.t, x.o])) : null;
  const kur = (a, giris) => { Object.assign(a, planV(giris, a.atr, a.yon)); a.d = Math.abs(a.giris - a.stop) / a.giris; a.L = kaldirac(a.d); a.liq = tasfiye(a.giris, a.L, a.yon); return a; };
  const kapat = i => { for (const a of D.acik.filter(a => a.coin === coin && a.tf === tf)) {
    const g = yer.get(a.t0), sil = () => D.acik.splice(D.acik.indexOf(a), 1);
    if (g == null) { if (e.length && a.t0 < e[0].t) { sil(); kapa(D, a.id, { net: 0 }, 0); } continue; }
    if (a.giris !== e[g].o) { kur(a, e[g].o); const p = D.kasa.poz.find(p => p.id === a.id); if (p) Object.assign(p, { giris: a.giris, stop: a.stop, hedef: a.hedef, d: a.d, L: a.L, liq: a.liq }); }
    const r = yurutV(Y, g, a.atr, "HEDEF", a.yon); if (!r || e[r.j].t > m[i].t) continue;
    const s = netV(r, a.L, a.yon, a.fon); sil(); kapa(D, a.id, s, a.fon);
    if ((a.sr ?? 1) === SURUM) { const x = (D.karne[`${tf}|${a.kurulum}`] ??= { n: 0, kaz: 0, net: 0, R: 0, tas: 0 }); x.n++; if (s.net > 0) x.kaz++; x.net += s.net; x.R += s.net / a.d; if (s.tasfiye) x.tas++; gunEkle(x, a.t0, s.net); }
    D.kapali.unshift({ id: a.id, coin, tf, kurulum: a.kurulum, yon: a.yon, L: a.L, giris: a.giris, cikis: s.tasfiye ? a.liq : r.cikis, t0: a.t0, t1: e[r.j].t + TF_MS[tf], neden: s.tasfiye ? "tasfiye" : r.neden, net: s.net, R: s.net / a.d, fon: a.fon }); D.kapali.length = Math.min(D.kapali.length, 300);
  } };
  let bas = m.findIndex(x => x.t > once); if (bas < 0) bas = ik;
  for (let i = bas; i <= ik; i++) {
    kapat(i); if (D.fund[coin] == null) continue;   // vadelisi bilinmeyen coin alınmaz
    for (const [k, yon] of uyanlarV(G, i)) {
      if (D.acik.some(a => a.coin === coin && a.tf === tf && a.kurulum === k)) continue;
      const t0 = G.t[i] + TF_MS[tf]; if (i < ik && G.t[i + 1] !== t0) continue; const giris = acilis?.get(t0) ?? (acilis ? e.at(-1)?.c : null) ?? (i < ik ? G.o[i + 1] : seri[i + 1]?.o ?? G.c[i]);
      const a = kur({ id: `${coin}|${tf}|${k}|${G.t[i]}`, coin, tf, kurulum: k, yon, t0, atr: G.atr[i], fon: 0, sr: SURUM }, giris); if (!(a.stop > 0 && a.hedef > 0 && a.L >= 0.3)) continue;
      D.acik.push(a); a.neden = al(D, a, kor) || "";
    }
  }
  D.son[ad] = m[ik].t;
}
// Vadeli fiyat = spot × (1 + baz). baz: OKX işaret fiyatının spota farkı; bot 10 dakikada bir yazar.
export const vadeliFiyat = (D, c, spot) => (spot > 0 ? spot * (1 + (D.baz?.[c] || 0)) : spot);
// Açık pozisyonun anlık hâli: kâr, tasfiyeye kalan yol, teminat
export const anlik = (p, f) => { const k = f > 0 ? p.yon * (f / p.giris - 1) : 0; return { k, kar: p.nom * k, tem: p.nom / p.L, uzak: f > 0 ? p.yon * (f - p.liq) / f : null }; };
export const degerV = (D, fiyat) => D.kasa.E + top(D.kasa.poz.map(p => anlik(p, fiyat(p.coin)).kar));
