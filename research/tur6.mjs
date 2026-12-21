// 6. tur — ön kayıt: research/ON-KAYIT-TUR6.md. Veri 5. turun önbelleğinden. Parçalar yan yana koşar:
// node research/tur6.mjs abc | node research/tur6.mjs d 1h|4h|1d  →  node research/tur6.mjs topla
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
import { hesapla, ISINMA } from "../docs/core/motor.mjs"; import { V, uyanlarV, planV, kaldirac, tasfiyeUzak } from "../docs/core/vadeli.mjs"; import { sma } from "../docs/core/gosterge.mjs"; import { TF_MS } from "../docs/core/veri.mjs";
const GUN = 864e5, HF = 7 * GUN, SON = Date.UTC(2026, 11, 20), BAS = { "1d": Date.UTC(2020, 0, 1), "4h": Date.UTC(2020, 0, 1), "1h": Date.UTC(2023, 0, 1) }, HACIM = 1e7;
const VD = process.env.VADELI_DIR || join(tmpdir(), "kriptoiq-vadeli"), SD = process.env.VERI_DIR || join(tmpdir(), "kriptoiq-veri"), [is, arg] = process.argv.slice(2);
const oku = f => { const b = readFileSync(f); return new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const mum = (d, s, tf) => { const f = join(d, `${s}_${tf}.bin`); if (!existsSync(f)) return null; const a = oku(f), o = []; for (let i = 0; i < a.length; i += 6) o.push({ t: a[i], o: a[i + 1], h: a[i + 2], l: a[i + 3], c: a[i + 4], q: a[i + 5] }); return o; };
const fonlama = s => { const a = oku(join(VD, `${s}_fon.bin`)), t = [], c = [0]; for (let i = 0; i < a.length; i += 2) { t.push(a[i]); c.push(c.at(-1) + a[i + 1]); } const y = x => { let l = 0, h = t.length; while (l < h) { const m = (l + h) >> 1; if (t[m] <= x) l = m + 1; else h = m; } return l; }; return { n: t.length, al: (a, b) => c[y(b)] - c[y(a)] }; };
const top = x => x.reduce((a, b) => a + b, 0), ort = x => x.length ? top(x) / x.length : null, bol = b => b + (SON - b) * 0.6;
const rnd = () => { let z = 20261222; return () => (z = (z * 16807) % 2147483647) / 2147483647; };
const sem = readdirSync(VD).filter(f => f.endsWith("_fon.bin")).map(f => f.slice(0, -8)).sort(), yaz = (ad, x) => writeFileSync(join(VD, `tur6-${ad}.json`), JSON.stringify(x));

if (is === "abc") {
  const C = new Map(); for (const s of sem) { const m = mum(VD, s, "1d"), F = fonlama(s); if (!m?.length || !F.n) continue; const a = sma(m.map(x => x.q), 30); C.set(s, { m, a, F, y: new Map(m.map((x, i) => [x.t, i])) }); }
  const H = []; for (let t = Date.UTC(2020, 0, 6); t + HF <= SON; t += HF) H.push(t);
  // [t, t+7g) getirisi: açılıştan açılışa; seri biterse son kapanış
  const haftalik = (x, t) => { const i = x.y.get(t); if (i == null) return null; const j = x.y.get(t + HF), son = j != null ? x.m[j].o : x.m[Math.min(x.m.length - 1, i + 6)].c; return son / x.m[i].o - 1; };
  const sonuc = [], R = {};
  const kos = (ad, sec) => { let W = new Map(); const r = []; for (const t of H) { const N = sec(t) || new Map(); let mal = 0, g = 0; for (const s of new Set([...W.keys(), ...N.keys()])) mal += Math.abs((N.get(s) || 0) - (W.get(s) || 0)); for (const [s, w] of N) { const x = C.get(s), k = haftalik(x, t); g += w * ((k ?? 0) - x.F.al(t, t + HF)); } r.push([t, g - mal * 0.001]); W = N; } R[ad] = r; };
  const evren = t => [...C].filter(([, x]) => { const i = x.y.get(t); return i >= 120 && x.y.get(t - GUN) === i - 1 && x.a[i - 1] >= HACIM; });
  for (const n of [7, 28, 90]) { const sira = t => { const L = evren(t).map(([s, x]) => { const i = x.y.get(t); return [s, x.m[i - 1].c / x.m[i - 1 - n].c - 1]; }).sort((a, b) => b[1] - a[1]); return L.length >= 20 ? L.map(x => x[0]) : null; };
    kos(`A UK ${n}g`, t => { const L = sira(t); if (!L) return null; const k = Math.floor(L.length / 5), W = new Map(); L.slice(0, k).forEach(s => W.set(s, 0.5 / k)); L.slice(-k).forEach(s => W.set(s, -0.5 / k)); return W; });
    kos(`A U ${n}g`, t => { const L = sira(t); if (!L) return null; const k = Math.floor(L.length / 5); return new Map(L.slice(0, k).map(s => [s, 1 / k])); }); }
  // B: spot + vadeli kısa
  const SP = new Map(); for (const s of C.keys()) { const m = mum(SD, s.replace(/^1000+(?=[A-Z])/, ""), "1d"); if (m?.length) SP.set(s, { m, y: new Map(m.map((x, i) => [x.t, i])) }); } console.log("vadeli", C.size, "· spot eşi olan", SP.size);
  const tasi = (ad, sec) => { let W = new Set(); const r = [], say = []; for (const t of H) { const [N, w] = sec(t); let g = 0; for (const s of N) { const sp = haftalik(SP.get(s), t) ?? 0, v = haftalik(C.get(s), t) ?? 0; g += w * (sp - v + C.get(s).F.al(t, t + HF)); } const mal = w * 0.0025 * [...new Set([...W, ...N])].filter(s => W.has(s) !== N.has(s)).length; r.push([t, (g - mal) / 1.5]); say.push(N.size); W = N; } R[ad] = r; console.log(ad, "ort. pozisyon", ort(say).toFixed(1)); };
  const f7 = (s, t) => C.get(s).F.al(t - HF, t) / 7 * 365;
  const eslesen = t => evren(t).map(x => x[0]).filter(s => { const p = SP.get(s), i = p?.y.get(t); if (i == null || i < 1) return false; const oran = p.m[i].o * (s.match(/^1(0+)(?=[A-Z])/) ? +s.match(/^10+/)[0] : 1) / C.get(s).m[C.get(s).y.get(t)].o; return oran > 0.9 && oran < 1.1; });
  for (const e of [0.1, 0.2]) tasi(`B ≥%${e * 100}`, t => [new Set(eslesen(t).map(s => [s, f7(s, t)]).filter(x => x[1] >= e).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0])), 0.1]);
  tasi("B BTC+ETH", t => [new Set(["BTCUSDT", "ETHUSDT"].filter(s => C.get(s).y.has(t) && SP.get(s).y.has(t) && f7(s, t) > 0)), 0.5]);
  // C: günlük karar, haftaya toplanır
  const gunluk = (kural, kisa) => { const r = new Map(); for (const s of ["BTCUSDT", "ETHUSDT"]) { const x = C.get(s), p = SP.get(s), c = p.m.map(q => q.c), g = kural(c); let w0 = 0; for (let t = H[0]; t < H.at(-1) + HF; t += GUN) { const j = x.y.get(t), k = p.y.get(t - GUN); if (j == null || k == null) continue; let w = g(k); if (!kisa) w = Math.max(0, w); const son = x.m[j + 1]?.o ?? x.m[j].c, h = H[Math.floor((t - H[0]) / HF)]; r.set(h, (r.get(h) || 0) + 0.5 * (w * (son / x.m[j].o - 1 - x.F.al(t, t + GUN)) - 0.001 * Math.abs(w - w0))); w0 = w; } } return H.map(t => [t, r.get(t) || 0]); };
  const S = n => c => { const m = sma(c, n); return i => m[i] == null ? 0 : c[i] > m[i] ? 1 : -1; }, M = c => i => { if (i < 90) return 0; const a = c[i] / c[i - 28] - 1, b = c[i] / c[i - 90] - 1; return a > 0 && b > 0 ? 1 : a < 0 && b < 0 ? -1 : 0; };
  for (const [ad, k] of [["SMA100", S(100)], ["SMA200", S(200)], ["28+90g", M]]) { R[`C UN ${ad}`] = gunluk(k, false); R[`C UK ${ad}`] = gunluk(k, true); }
  R["elde tut"] = gunluk(() => () => 1, false);
  const ist = x => { const v = x.map(q => q[1]), m = ort(v), sd = Math.sqrt(ort(v.map(q => (q - m) ** 2))); let e = 1, tp = 1, dd = 0; for (const q of v) { e *= Math.max(0, 1 + q); tp = Math.max(tp, e); dd = Math.max(dd, 1 - e / tp); } return { n: v.length, ort: m, sharpe: sd ? m / sd * Math.sqrt(52) : 0, dd, yil: Math.pow(Math.max(e, 1e-9), 52 / v.length) - 1 }; };
  const p = x => { const v = x.map(q => q[1]), r = rnd(), n = v.length; let k = 0; for (let b = 0; b < 4000; b++) { let s = 0; for (let i = 0; i < n; i += 4) { const a = (r() * n) | 0; for (let j = 0; j < 4 && i + j < n; j++) s += v[(a + j) % n]; } if (s <= 0) k++; } return (k + 1) / 4001; };
  const b = bol(BAS["1d"]); for (const [ad, r] of Object.entries(R)) { const u = Math.ceil(r.length / 3), og = ist(r.filter(x => x[0] + HF <= b)), te = r.filter(x => x[0] >= b), y = { ad, og: og.ort, ogS: og.sharpe, ...ist(te), p: p(te), ucluk: [0, 1, 2].map(j => ort(r.slice(j * u, (j + 1) * u).map(x => x[1]))) }; sonuc.push(y); }
  yaz("abc", sonuc); console.log("tamam");
}

if (is === "d") {
  const tf = arg, T = []; let dene = 0, dolan = 0;
  for (const s of sem) { const d = mum(VD, s, "1d"), a = sma(d.map(x => x.q), 30), M = new Set(); d.forEach((x, i) => { if (i >= 59 && a[i] >= HACIM) M.add(x.t); }); if (![...M].some(t => t >= BAS[tf] - GUN)) continue;
    const m = mum(VD, s, tf); if (!m || m.length < ISINMA + 50) continue; const F = fonlama(s); if (!F.n) continue; const G = hesapla(m), acik = {};
    for (let i = ISINMA; i < m.length - 1; i++) { const t = m[i + 1].t; if (t < BAS[tf] || t - m[i].t !== TF_MS[tf] || !M.has(Math.floor(t / GUN) * GUN - GUN)) continue;
      for (const [k, yon] of uyanlarV(G, i)) { if (acik[k] >= i + 1) continue; const at = G.atr[i], lim = G.c[i] - yon * 0.25 * at, g = i + 1; if (!(lim > 0)) continue; dene++;
        const uc = yon > 0 ? G.l[g] : G.h[g]; if (yon * (uc - lim * (1 - yon * 0.0002)) > 0) continue; dolan++;
        const giris = yon * (G.o[g] - lim) < 0 ? G.o[g] : lim, { stop, hedef } = planV(giris, at, yon); if (!(stop > 0 && hedef > 0)) continue; let ters = 0, r = null;
        for (let j = g; j < G.c.length; j++) { const kotu = yon > 0 ? G.l[j] : G.h[j], iyi = yon > 0 ? G.h[j] : G.l[j]; ters = Math.max(ters, yon * (giris - kotu) / giris);
          if (yon * (kotu - stop) <= 0) { r = { px: j > g ? (yon > 0 ? Math.min(G.o[j], stop) : Math.max(G.o[j], stop)) : stop, j, mal: 0.0012 }; break; }
          if (j > g && yon * (iyi - hedef) >= 0) { r = { px: hedef, j, mal: 0.0004 }; break; } if (j >= g + 19) { r = { px: G.c[j], j, mal: 0.0012 }; break; } }
        if (!r) { acik[k] = Infinity; continue; } acik[k] = r.j; const dd = 2 * at / giris, L = kaldirac(dd); if (L < 0.3) continue; const t2 = m[r.j].t + TF_MS[tf], ham = yon * (r.px / giris - 1), net = ters >= tasfiyeUzak(L) ? -1 / L - 0.0002 : ham - r.mal - yon * F.al(t, t2); T.push([k, yon, t, t2, net, ham]); } } }
  const b = bol(BAS[tf]), S = []; for (const k of [...new Set(T.map(x => x[0]))]) { const x = T.filter(q => q[0] === k), og = x.filter(q => q[3] <= b), te = x.filter(q => q[2] >= b), W = new Map(); for (const q of te) { const w = Math.floor(q[2] / HF), a = W.get(w) || [0]; a[0] += q[4]; W.set(w, a); } const A = [...W.values()], r = rnd(); let kt = 0; for (let n = 0; n < 4000; n++) { let s = 0; for (let i = 0; i < A.length; i++) s += A[(r() * A.length) | 0][0]; if (s <= 0) kt++; }
    S.push({ tf, k, yon: x[0][1], n: x.length, nT: te.length, og: ort(og.map(q => q[4])), te: ort(te.map(q => q[4])), hamT: ort(te.map(q => q[5])), kazT: te.filter(q => q[4] > 0).length / te.length, ucluk: [0, 1, 2].map(j => ort(x.filter(q => Math.min(2, Math.floor((q[2] - BAS[tf]) / ((SON - BAS[tf]) / 3))) === j).map(q => q[4]))), p: A.length < 8 ? 1 : (kt + 1) / 4001 }); }
  yaz("d-" + tf, { S, dolum: dolan / dene }); console.log(tf, T.length, "işlem · dolum", (dolan / dene).toFixed(3));
}

if (is === "topla") {
  const al = ad => JSON.parse(readFileSync(join(VD, `tur6-${ad}.json`), "utf8")), H = al("abc"), tut = H.find(x => x.ad === "elde tut"), K = H.filter(x => x !== tut), DD = ["1d", "4h", "1h"].map(tf => [tf, al("d-" + tf)]), D = DD.flatMap(x => x[1].S), hep = [...K, ...D].sort((a, b) => a.p - b.p); let e = -1; hep.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / Math.max(45, hep.length)) e = i; });
  hep.forEach((x, i) => { x.bh = i <= e; }); for (const x of K) x.gecer = x.bh && x.sharpe >= 1 && x.og > 0 && x.ucluk.every(u => u > 0) && x.dd <= 0.35 && (x.ad[0] !== "B" || x.yil >= 0.05) && (x.ad[0] !== "C" || x.sharpe > tut.sharpe); for (const x of D) x.gecer = x.bh && x.nT >= 30 && x.te >= 0.005 && x.kazT >= 0.52 && x.og > 0 && x.ucluk.every(u => u > 0);
  const y = v => (v * 100).toFixed(2); for (const x of [...K, tut]) console.log(`${x.gecer ? "✅" : "·"} ${x.ad}: öğr/hf ${y(x.og)} (S ${x.ogS.toFixed(2)}) test/hf ${y(x.ort)} S ${x.sharpe.toFixed(2)} yıl ${y(x.yil)} dd ${y(x.dd)} üç ${x.ucluk.map(y).join("/")} p ${x.p.toFixed(3)}${x.bh ? "*" : ""}`);
  for (const x of D) console.log(`${x.gecer ? "✅" : "·"} ${x.tf} ${x.k} n${x.nT} öğr ${y(x.og)} test ${y(x.te)} ham ${y(x.hamT)} kaz ${y(x.kazT)} p ${x.p.toFixed(3)}`); for (const [tf, d] of DD) console.log("dolum", tf, y(d.dolum));
  const f = new URL("../docs/veri/olcum.json", import.meta.url), o = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JSON.stringify({ ...o, tur6: { tarih: "2026-12-20", not: "Farklı kazanç kaynakları: güçlü al/zayıf sat, funding geliri, BTC/ETH trendi, limit emirle giriş. Ön kayıt: research/ON-KAYIT-TUR6.md", kaynak: K, tut, limit: D, dolum: Object.fromEntries(DD.map(([tf, d]) => [tf, d.dolum])) } }, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? +v.toFixed(5) : v), 1));
}
