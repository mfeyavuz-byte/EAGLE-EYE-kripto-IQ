// 7. tur — ön kayıt: research/ON-KAYIT-TUR7.md. GitHub Actions'ta koşar (olcum.yml, is=tur7): node research/tur7.mjs 4h|1d
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
import { iste, evrenMi, TF_MS } from "../docs/core/veri.mjs"; import { hesapla, uyanlar, yurut, KURULUMLAR, ISINMA } from "../docs/core/motor.mjs"; import { KISA, uyanlarK } from "../docs/core/vadeli.mjs"; import { sma } from "../docs/core/gosterge.mjs";
import { al, havuz, ort, pHafta, bh, GUN, SON, BAS, JS } from "./ortak.mjs";
export const karar7 = S => { for (const x of S) x.gecer = x.nT >= 30 && (x.grup === "C" ? x.sh > x.shTut && x.dd <= x.ddTut * 2 / 3 : x.te >= 0.005 && (x.grup !== "A" || x.gor >= 0.005)) && x.te > 0 && x.og > 0 && x.ucluk.every(u => u > 0) && x.bh; return S; };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tf = process.argv[2], ADIM = TF_MS[tf], B0 = BAS[tf], BOL = B0 + (SON - B0) * 0.6, SURE = [7, 30], MAL = 0.003;
  const bilgi = await iste("/api/v3/exchangeInfo?permissions=SPOT&showPermissionSets=false"), hep = bilgi.symbols.filter(x => evrenMi(x.symbol)).map(x => x.symbol), likit = new Map(); let yok = 0;
  await havuz(hep, 8, async s => { try { const d = await al(s, "1d"), a = sma(d.map(x => x.q), 30), M = new Set(); d.forEach((x, i) => { if (i >= 59 && a[i] >= 1e7) M.add(x.t); }); if ([...M].some(t => t >= B0 - GUN)) likit.set(s, M); } catch { yok++; } });
  const icinde = (s, t) => likit.get(s)?.has(Math.floor(t / GUN) * GUN - GUN), top = new Map(SURE.map(g => [g, new Map()])), A = [], BB = [], CC = {}; console.log(tf, "coin", likit.size, "veri yok", yok);
  await havuz([...likit.keys()], 6, async s => {
    let m; try { m = await al(s, tf); } catch { yok++; return; } if (m.length < ISINMA + 50) return; const G = hesapla(m), n = m.length, dolu = {}, acik = {}, kisa = new Uint8Array(n);
    const ileri = (g, gun) => { const j = g + gun * GUN / ADIM; return j < n && m[j].t - m[g].t === gun * GUN ? m[j].o / m[g].o - 1 : null; };
    for (let i = ISINMA; i < n - 1; i++) { const g = i + 1, t = m[g].t; if (t < B0 || t - m[i].t !== ADIM || !icinde(s, t)) continue;
      for (const gun of SURE) { const v = ileri(g, gun); if (v != null) { const M = top.get(gun), x = M.get(t); if (x) { x[0] += v; x[1]++; } else M.set(t, [v, 1]); } }
      for (const k of uyanlarK(G, i)) { if (k === "TREND_K") kisa[i] = 1; for (const gun of SURE) { const a = k + gun; if (dolu[a] > g) continue; const v = ileri(g, gun); if (v == null) continue; dolu[a] = g + gun * GUN / ADIM; A.push([k, gun, t, v]); } } }
    for (let i = ISINMA; i < n - 1; i++) { const g = i + 1, t = m[g].t; if (t < B0 || t - m[i].t !== ADIM || !icinde(s, t)) continue;
      for (const k of uyanlar(G, i)) { if (acik[k] >= g) continue; const r = yurut(G, g, G.atr[i], "HEDEF"); if (!r) { acik[k] = Infinity; continue; } acik[k] = r.j; for (let j = g; j < r.j; j++) if (kisa[j]) { BB.push([k, t, m[j + 1].o / m[g].o - 1 - r.getiri]); break; } } }
    if (s === "BTCUSDT" || s === "ETHUSDT") { const x = []; let w = 1; for (let i = ISINMA; i < n - 1; i++) { const g = i + 1; if (m[g].t < B0) continue; const y = G.st.yon[i] === -1 && G.c[i] < G.ema200[i] ? 0 : G.st.yon[i] === 1 ? 1 : w, k = (g + 1 < n ? m[g + 1].o : m[g].c) / m[g].o - 1; x.push([m[g].t, y * k - Math.abs(y - w) * 0.0015, k]); w = y; } CC[s] = x; }
  });
  const S = [], ucl = (L, f) => [0, 1, 2].map(j => ort(L.filter(x => Math.min(2, Math.floor((x[0] - B0) / ((SON - B0) / 3))) === j).map(f)));
  // L: [zaman, kazanç, görece]
  const ekle = (o, L, kume) => { L.sort((a, b) => a[0] - b[0]); const te = L.filter(x => x[0] >= BOL), og = L.filter(x => x[0] < BOL - (o.gun || 0) * GUN), g = x => (o.grup === "A" ? x[2] : x[1]); S.push({ tf, ...o, n: L.length, nT: te.length, og: ort(og.map(g)), te: ort(te.map(x => x[1])), ...(o.grup === "A" ? { gor: ort(te.map(x => x[2])) } : {}), kazT: te.length ? te.filter(x => g(x) > 0).length / te.length : null, ucluk: ucl(L, g), p: pHafta(te.map(x => [x[0] / kume, g(x)])) }); };
  for (const k of Object.keys(KISA)) for (const gun of SURE) ekle({ grup: "A", k, gun }, A.filter(x => x[0] === k && x[1] === gun).map(([, , t, v]) => { const o = top.get(gun).get(t); return [t, -v - MAL, o[0] / o[1] - v]; }), gun > 7 ? 4 : 1);
  for (const k of Object.keys(KURULUMLAR)) ekle({ grup: "B", k }, BB.filter(x => x[0] === k).map(x => [x[1], x[2]]), 1);
  { const e = new Map(CC.ETHUSDT.map(x => [x[0], x])), gun = new Map(); for (const b of CC.BTCUSDT) { const x = e.get(b[0]); if (!x) continue; const d = Math.floor(b[0] / GUN) * GUN, y = gun.get(d) || [1, 1]; y[0] *= 1 + (b[1] + x[1]) / 2; y[1] *= 1 + (b[2] + x[2]) / 2; gun.set(d, y); }
    const L = [...gun].map(([t, [a, b]]) => [t, a - b, 0, a - 1, b - 1]); ekle({ grup: "C", k: "BTC+ETH" }, L, 1); const te = L.filter(x => x[0] >= BOL), ist = j => { const v = te.map(x => x[j]), o = ort(v), sd = Math.sqrt(ort(v.map(x => (x - o) ** 2))); let q = 1, tp = 1, dd = 0; for (const x of v) { q *= 1 + x; tp = Math.max(tp, q); dd = Math.max(dd, 1 - q / tp); } return [o / sd * Math.sqrt(365), dd, q ** (365 / v.length) - 1]; }, a = ist(3), b = ist(4); Object.assign(S.at(-1), { sh: a[0], dd: a[1], yil: a[2], shTut: b[0], ddTut: b[1], yilTut: b[2] }); }
  karar7(bh(S)); const y = v => (v == null ? "—" : (v * 100).toFixed(2)); for (const x of S) console.log(x.gecer ? "✅" : "·", x.grup, x.tf, x.k, x.gun || "", `${x.n}(${x.nT}) öğr ${y(x.og)} test ${y(x.te)} görece ${y(x.gor)} kaz ${y(x.kazT)} üçlük ${x.ucluk.map(y).join("/")} p ${x.p.toFixed(3)}`, x.sh != null ? `Sh ${x.sh.toFixed(2)}/${x.shTut.toFixed(2)} dd ${y(x.dd)}/${y(x.ddTut)} yıl ${y(x.yil)}/${y(x.yilTut)}` : "");
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, tur7: { tarih: new Date(SON).toISOString().slice(0, 10), not: "Kısa sinyal gelince eldeki spotu satmak işe yarıyor mu? Ön kayıt: research/ON-KAYIT-TUR7.md", sonuc: S } }));
}
