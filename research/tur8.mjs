// 8. tur — ön kayıt: research/ON-KAYIT-TUR8.md. Yalnız GitHub Actions: node research/tur8.mjs 1d|4h|1h
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
import { iste, evrenMi, TF_MS } from "../docs/core/veri.mjs"; import { hesapla, uyanlar, yurut, CIKIS, KURULUMLAR, ISINMA } from "../docs/core/motor.mjs"; import { sma } from "../docs/core/gosterge.mjs"; import { gunBaglam, ozellik, puanla, OZ } from "../docs/core/suzgec.mjs";
import { al, havuz, ort, pHafta, GUN, SON, BAS, JS } from "./ortak.mjs"; import { agacEgit, sirtEgit } from "./model.mjs";
export const DENEME = 57;
export const karar8 = S => { const s = [...S].sort((a, b) => a.p - b.p); let e = -1; s.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / DENEME) e = i; }); s.forEach((x, i) => { x.bh = i <= e; x.gecer = x.nT >= 100 && x.te >= 0.005 && x.kf >= 1.2 && x.og > 0 && x.ucluk.every(u => u > 0) && x.bh && (x.hepT == null || x.te > x.hepT); }); return S; };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tf = process.argv[2], ADIM = TF_MS[tf], B0 = BAS[tf], BOL = B0 + (SON - B0) * 0.6, MAL = 0.003, UF = [1, 3, 5, 10, 20], ILK = B0 + (tf === "1h" ? 365 : 730) * GUN, CEYREK = 91 * GUN;
  const bilgi = await iste("/api/v3/exchangeInfo?permissions=SPOT&showPermissionSets=false"), hep = bilgi.symbols.filter(x => evrenMi(x.symbol)).map(x => x.symbol), G1 = new Map(), likit = new Map(); let yok = 0;
  await havuz(hep, 8, async s => { try { const d = await al(s, "1d"), a = sma(d.map(x => x.q), 30), M = new Set(); d.forEach((x, i) => { if (i >= 59 && a[i] >= 1e7) M.add(x.t); }); if ([...M].some(t => t >= B0 - GUN)) { likit.set(s, M); G1.set(s, { d, y: new Map(d.map((x, i) => [x.t, i])) }); } } catch { yok++; } });
  const icinde = (s, t) => likit.get(s)?.has(Math.floor(t / GUN) * GUN - GUN); console.log(tf, "coin", likit.size, "veri yok", yok);
  // günlük bağlam: gün başına bir kez, yalnız o gün evrende olan coinler + BTC
  const BG = new Map(), baglam = t => { const g = Math.floor(t / GUN) * GUN - GUN; let b = BG.get(g); if (!b) { const D = {}; for (const [s, x] of G1) { const i = x.y.get(g); if (i != null && (likit.get(s).has(g) || s === "BTCUSDT")) D[s] = x.d.slice(Math.max(0, i - 199), i + 1); } b = gunBaglam(D, "BTCUSDT"); for (const s in b.coin) b.coin[s].yas = G1.get(s).y.get(g) + 1; BG.set(g, b); } return b; };
  const top = UF.map(() => new Map()), T = [], RO = [], CI = [], TE = [];
  await havuz([...likit.keys()], 4, async s => {
    let m; try { m = await al(s, tf); } catch { yok++; return; } if (m.length < ISINMA + 50) return; const G = hesapla(m), n = m.length, ac = {};
    for (let i = ISINMA; i < n - 1; i++) { const g = i + 1, t = m[g].t; if (t < B0 || t - m[i].t !== ADIM || !icinde(s, t)) continue;
      const ile = UF.map(u => { const j = g + u - 1; return j < n && m[j].t - t === (u - 1) * ADIM ? m[j].c / m[g].o - 1 : null; }); ile.forEach((v, q) => { if (v == null) return; const x = top[q].get(t); if (x) { x[0] += v; x[1]++; } else top[q].set(t, [v, 1]); });
      const K = uyanlar(G, i), a = G.atr[i], stop = 2 * a / m[g].o;
      for (const k of K) {
        if (!(ac["R" + k] >= g)) { ac["R" + k] = g + 19; RO.push([k, t, ile]); }
        if (!(ac["H" + k] >= g)) { const r = yurut(G, g, a, "HEDEF"); if (!r) ac["H" + k] = Infinity; else { ac["H" + k] = r.j; T.push({ s, k, t, t2: m[r.j].t + ADIM, net: r.getiri - MAL, y: Math.max(-1.5, Math.min(2, (r.getiri - MAL) / stop)), x: ozellik(G, i, k, s, baglam(t), NaN) });
          // E1: 3. mum kapanışı girişin altındaysa sonraki açılışta çık
          const j3 = g + 2; let c = r.getiri; if (r.j > j3 && j3 + 1 < n && m[j3].c < m[g].o) c = m[j3 + 1].o / m[g].o - 1; CI.push(["E1", k, t, c - MAL]); } }
        if (!(ac["E" + k] >= g)) { const st = m[g].o - 3 * a; let c = null, j = g; for (; j < Math.min(n, g + 10); j++) { if (m[j].l <= st) { c = (j > g ? Math.min(m[j].o, st) : st) / m[g].o - 1; break; } } if (c == null && g + 9 < n) { j = g + 9; c = m[j].c / m[g].o - 1; } if (c == null || !(st > 0)) ac["E" + k] = Infinity; else { ac["E" + k] = j; CI.push(["E2", k, t, c - MAL]); } }
        if (!(ac["T" + k] >= g)) { let e = null, j = g; for (; j < Math.min(n, g + 3); j++) if (m[j].h > m[i].h) { e = Math.max(m[j].o, m[i].h) * 1.0005; break; } if (e == null) { ac["T" + k] = g + 2; continue; }
          const st = e - CIKIS.STOP * a, hd = e + CIKIS.HEDEF * a, sn = j + CIKIS.HEDEF_MUM - 1; let c = null, q = j; if (!(st > 0)) continue; for (; q < n; q++) { if (m[q].l <= st) { c = (q > j ? Math.min(m[q].o, st) : st) / e - 1; break; } if (q > j && m[q].h >= hd) { c = Math.max(m[q].o, hd) / e - 1; break; } if (q >= sn) { c = m[q].c / e - 1; break; } } if (c == null) ac["T" + k] = Infinity; else { ac["T" + k] = q; TE.push([k, m[j].t, c - MAL]); } }
      } }
  });
  // aynı anda sinyal veren coin oranı
  { const S = new Map(); for (const x of T) { const a = S.get(x.t) || new Set(); a.add(x.s); S.set(x.t, a); } const kj = OZ.indexOf("kalabalik"); for (const x of T) { x.ay = S.get(x.t).size; x.x[kj] = x.ay / (top[0].get(x.t)?.[1] || 1); } } T.sort((a, b) => a.t - b.t); console.log("işlem", T.length);
  const kf = v => { let a = 0, z = 0; for (const x of v) x > 0 ? (a += x) : (z -= x); return z ? a / z : null; }, S = [];
  const ekle = (o, L, bas = B0) => { L.sort((a, b) => a[0] - b[0]); const te = L.filter(x => x[0] >= BOL), og = L.filter(x => x[0] < BOL - 20 * ADIM); S.push({ tf, ...o, n: L.length, nT: te.length, og: ort(og.map(x => x[1])), te: ort(te.map(x => x[1])), kf: kf(te.map(x => x[1])), kazT: te.length ? te.filter(x => x[1] > 0).length / te.length : null, ucluk: [0, 1, 2].map(j => ort(L.filter(x => Math.min(2, Math.floor((x[0] - bas) / ((SON - bas) / 3))) === j).map(x => x[1]))), p: pHafta(te) }); };
  // 1 röntgen
  const RT = [], yasayan = []; for (const k of Object.keys(KURULUMLAR)) { const L = RO.filter(x => x[0] === k), fark = (q, f) => L.filter(x => x[2][q] != null && f(x[1])).map(x => { const o = top[q].get(x[1]); return [x[1], x[2][q] - o[0] / o[1]]; }); const og = UF.map((_, q) => ort(fark(q, t => t < BOL - 20 * ADIM).map(x => x[1]))), te = UF.map((_, q) => ort(fark(q, t => t >= BOL).map(x => x[1]))); RT.push({ tf, k, n: L.length, og, te, p10: pHafta(fark(3, t => t >= BOL)) }); if (og[3] > 0) yasayan.push(k); }
  // 2 süzgeç
  const kural = {}, dis = (egit, ad) => { const o = []; for (let q = ILK; q < SON; q += CEYREK) { const e = T.filter(x => x.t2 <= q), v = T.filter(x => x.t >= q && x.t < q + CEYREK); if (e.length < 300 || !v.length) continue; const f = egit(e), tp = e.map(x => f(x.x)).sort((a, b) => a - b), es = tp[Math.floor(tp.length * 0.8)]; for (const x of v) { const p = f(x.x); o.push({ t: x.t, net: x.net, p, sec: p > es }); } } return (kural[ad] = o); };
  const W = e => e.map(x => 1 / Math.sqrt(x.ay)), agac = (e, kor = null) => { const M = agacEgit(e.map(x => (kor ? kor(x.x) : x.x)), e.map(x => x.y), W(e)); return x => puanla(M, kor ? kor(x) : x); };
  dis(e => sirtEgit(e.map(x => x.x), e.map(x => x.y), W(e)), "sırt"); dis(e => agac(e), "ağaç"); dis(e => agac(e, x => x.map((v, j) => (j < 2 ? 0 : v))), "akışsız");
  const hepT = ort(kural["ağaç"].filter(x => x.t >= BOL).map(x => x.net)), dilim = o => { const te = o.filter(x => x.t >= BOL).sort((a, b) => a.p - b.p), n = te.length; return [0, 1, 2, 3, 4].map(j => ort(te.slice(Math.floor(n * j / 5), Math.floor(n * (j + 1) / 5)).map(x => x.net))); };
  for (const ad of ["sırt", "ağaç"]) { ekle({ grup: "süzgeç", k: ad }, kural[ad].filter(x => x.sec).map(x => [x.t, x.net]), ILK); Object.assign(S.at(-1), { hepT, dilim: dilim(kural[ad]) }); }
  const ak = kural["akışsız"].filter(x => x.sec && x.t >= BOL).map(x => x.net), akissiz = { te: ort(ak), n: ak.length, dilim: dilim(kural["akışsız"]) };
  // 3 günün en iyisi
  for (const N of [1, 2]) { const D = new Map(); for (const x of kural["ağaç"].filter(x => x.sec)) { const d = Math.floor(x.t / GUN), a = D.get(d) || []; a.push(x); D.set(d, a); } ekle({ grup: "en iyi", k: "günde " + N }, [...D.values()].flatMap(a => a.sort((p, q) => q.p - p.p).slice(0, N)).map(x => [x.t, x.net]), ILK); S.at(-1).hepT = hepT; }
  // 4 çıkış · 5 teyit
  for (const k of yasayan) for (const e of ["E1", "E2"]) ekle({ grup: "çıkış", k, e }, CI.filter(x => x[0] === e && x[1] === k).map(x => [x[2], x[3]]));
  for (const k of Object.keys(KURULUMLAR)) ekle({ grup: "teyit", k }, TE.filter(x => x[0] === k).map(x => [x[1], x[2]]));
  // canlı için dondurulan son model
  const son = agacEgit(T.map(x => x.x), T.map(x => x.y), W(T)), tp = T.map(x => puanla(son, x.x)).sort((a, b) => a - b), ro = v => +v.toPrecision(5), model = { tf, n: T.length, taban: ro(son.taban), esik: ro(tp[Math.floor(tp.length * 0.8)]), yuzde: Array.from({ length: 21 }, (_, i) => ro(tp[Math.min(tp.length - 1, Math.floor(tp.length * i / 20))])), med: son.med.map(ro), agac: son.agac.map(([f, e, l, r]) => [f, ro(e), l.map(ro), r.map(ro)]) };
  karar8(S); const y = v => (v == null ? "—" : (v * 100).toFixed(2)); for (const x of RT) console.log("röntgen", x.k, x.n, "öğr", x.og.map(y).join("/"), "test", x.te.map(y).join("/"), "p10", x.p10); for (const x of S) console.log(x.gecer ? "✅" : "·", x.grup, x.k, x.e || "", `${x.n}(${x.nT}) önce ${y(x.og)} test ${y(x.te)} hep ${y(x.hepT)} kf ${x.kf?.toFixed(2)} üç ${x.ucluk.map(y).join("/")} p ${x.p.toFixed(3)}`, x.dilim ? "dilim " + x.dilim.map(y).join("/") : ""); console.log("akışsız", y(akissiz.te), akissiz.dilim.map(y).join("/"));
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, tur8: { tarih: new Date(SON).toISOString().slice(0, 10), not: "Mevcut sinyallerin iyisi önceden ayrılabiliyor mu? Ön kayıt: research/ON-KAYIT-TUR8.md", rontgen: RT, akissiz: [{ tf, ...akissiz }], sonuc: S, model } }));
}
