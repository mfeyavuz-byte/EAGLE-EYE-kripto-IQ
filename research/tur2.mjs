// 2. tur — portföy kuralları (ön kayıt: ON-KAYIT-TUR2.md). Günlük önbellek research/olc.mjs 1d ile dolar. Çalıştır: node research/tur2.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sma } from "../docs/core/gosterge.mjs";
import { rsPuan } from "../docs/core/motor.mjs";
import { evrenMi } from "../docs/core/veri.mjs";
const DIR = process.env.VERI_DIR || join(tmpdir(), "kriptoiq-veri"), GUN = 864e5, BAS = Date.UTC(2018, 0, 1), SON = Date.UTC(2026, 11, 20), MAL = 0.0015, N = 10, KOK = new URL(".", import.meta.url).pathname;
const oku = f => { const b = readFileSync(f), a = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), o = []; for (let i = 0; i < a.length; i += 6) o.push({ t: a[i], o: a[i + 1], h: a[i + 2], l: a[i + 3], c: a[i + 4], q: a[i + 5] }); return o; };
// Veri düzeltmesi (sonuç görüldükten sonra eklendi, kural değişmedi): günlük seride boşluk = işlem durması / token takası (QUICK, BNX, SUN, COCOS…) →
// boşluktan sonrası ayrı coin sayılır; eldeki pozisyon son kapanıştan çıkar. Aksi hâlde 1000:1 takas %99,9 kayıp görünüyordu.
const V = new Map(); for (const f of readdirSync(DIR).filter(f => f.endsWith("_1d.bin") && evrenMi(f.slice(0, -7)))) { const s = f.slice(0, -7), M = oku(join(DIR, f)); let b = 0, k = 0;
  for (let i = 1; i <= M.length; i++) if (i === M.length || M[i].t - M[i - 1].t !== GUN) { const m = M.slice(b, i); if (m.length >= 60) V.set(k ? `${s}#${k}` : s, { m, ix: new Map(m.map((x, j) => [x.t, j])), lik: sma(m.map(x => x.q), 30), c: m.map(x => x.c) }); b = i; k++; } }
const B = V.get("BTCUSDT"), gunler = []; for (let t = BAS; t < SON; t += GUN) gunler.push(t);

// funding: sembol → gün → o günün ortalaması (Binance vadeli; istek sınırı 500 / 5 dk)
const fdos = join(DIR, "funding.json"); let FU = existsSync(fdos) ? JSON.parse(readFileSync(fdos, "utf8")) : null;
if (!FU) {
  FU = {}; const bekle = ms => new Promise(r => setTimeout(r, ms)), top = Date.now();
  const js = async u => { for (let k = 0; k < 6; k++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (r.ok) return await r.json(); if (r.status === 400) return []; await bekle(30000); } catch { await bekle(3000); } } throw new Error("funding alınamadı " + u); };
  const aday = [...V].filter(([, v]) => v.lik.some(x => x >= 1e7)).map(x => x[0]);
  for (const s of aday) for (const ad of [s, "1000" + s]) { let t = Date.UTC(2019, 8, 1); const o = {}; for (;;) { const r = await js(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${ad}&startTime=${t}&limit=1000`); await bekle(640); for (const x of r) { const g = Math.floor(x.fundingTime / GUN) * GUN, a = (o[g] ??= [0, 0]); a[0] += +x.fundingRate; a[1]++; } if (r.length < 1000) break; t = r.at(-1).fundingTime + 1; } if (Object.keys(o).length) { FU[s] = Object.fromEntries(Object.entries(o).map(([g, a]) => [g, a[0] / a[1]])); break; } }
  writeFileSync(fdos, JSON.stringify(FU)); console.log(`funding: ${Object.keys(FU).length}/${aday.length} coin · ${((Date.now() - top) / 6e4).toFixed(0)} dk`);
}
const fund7 = (s, t) => { const o = FU[s.split("#")[0]]; if (!o) return null; let a = 0, n = 0; for (let k = 0; k < 7; k++) { const v = o[t - k * GUN]; if (v != null) { a += v; n++; } } return n >= 4 ? a / n : null; };

const b200 = sma(B.c, 200), btcUst = t => { const i = B.ix.get(t); return b200[i] != null && B.c[i] > b200[i]; };
const evren = t => [...V].flatMap(([s, v]) => { const i = v.ix.get(t); return i != null && i >= 59 && v.lik[i] >= 1e7 ? [[s, v, i]] : []; });
const get = (v, i, n) => (i >= n ? v.c[i] / v.c[i - n] - 1 : null), enIyi = (L, f, yon = 1) => L.map(([s, v, i]) => [s, f(v, i, s)]).filter(x => x[1] != null && isFinite(x[1])).sort((a, b) => yon * (b[1] - a[1])).slice(0, N).map(x => x[0]);
const esit = L => Object.fromEntries(L.map(s => [s, 1 / N])), mom = n => t => esit(enIyi(evren(t), (v, i) => get(v, i, n))), rsk = t => esit(enIyi(evren(t), (v, i) => (i >= 126 ? rsPuan(v.c.slice(Math.max(0, i - 252), i + 1)) : null)));
const suz = f => t => (btcUst(t) ? f(t) : {}), oyn = (s, t) => { const v = V.get(s), i = v.ix.get(t); let a = 0; for (let k = 0; k < 30; k++) a += Math.log(v.c[i - k] / v.c[i - k - 1]) ** 2; return Math.sqrt(a / 30); };
const KURAL = {
  BTC: ["BTC al-tut", "t", () => ({ BTCUSDT: 1 }), 1], EVREN: ["Evren eşit ağırlık", "h", t => { const L = evren(t); return Object.fromEntries(L.map(x => [x[0], 1 / L.length])); }, 1],
  BTC200: ["BTC, 200 gün ortalaması üstündeyken", "g", t => (btcUst(t) ? { BTCUSDT: 1 } : {})], BTCKADEME: ["BTC kademeli trend (20/65/150/200)", "g", t => { const i = B.ix.get(t), k = [20, 65, 150, 200].filter(n => i >= n && B.c[i] > B.c.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n).length / 4; return k ? { BTCUSDT: k } : {}; }],
  MOM30: ["30 gün momentum, ilk 10", "h", mom(30)], MOM90: ["90 gün momentum, ilk 10", "h", mom(90)], RS: ["Göreli güç, ilk 10", "h", rsk], MOM30F: ["30 gün momentum + BTC filtresi", "h", suz(mom(30))], MOM90F: ["90 gün momentum + BTC filtresi", "h", suz(mom(90))], RSF: ["Göreli güç + BTC filtresi", "h", suz(rsk)],
  MOM90FV: ["90 gün momentum + filtre, oynaklık ağırlıklı", "h", suz(t => { const L = Object.keys(mom(90)(t)), w = L.map(s => 1 / oyn(s, t)), T = w.reduce((a, b) => a + b, 0); return Object.fromEntries(L.map((s, i) => [s, w[i] / T * L.length / N])); })],
  MOM90FF: ["90 gün momentum + filtre, yüksek funding elenir", "h", suz(t => esit(enIyi(evren(t), (v, i, s) => (fund7(s, t) >= 0.0003 ? null : get(v, i, 90)))))], DUSUKF: ["En düşük funding 10 + BTC filtresi", "h", suz(t => esit(enIyi(evren(t), (v, i, s) => fund7(s, t), -1)))],
};
// günlük yürütme: t gününün açılışında yeni ağırlık (karar t−1 kapanışı), gün içi getiri açılış→kapanış, gece kapanış→açılış
function kos(tip, f) {
  let K = { nakit: 1, p: {} }, R = [], onceki = 1, devir = 0; const son = {};
  for (const t of gunler) {
    const deger = alan => K.nakit + Object.entries(K.p).reduce((a, [s, ad]) => { const v = V.get(s), i = v.ix.get(t); return a + ad * (i != null ? v.m[i][alan] : son[s]); }, 0);
    if (t === BAS || tip === "g" || (tip === "h" && new Date(t).getUTCDay() === 1)) {
      const d = deger("o"), w = f(t - GUN), px = s => { const i = V.get(s).ix.get(t); return i != null ? V.get(s).m[i].o : null; }, hep = new Set([...Object.keys(K.p), ...Object.keys(w)]); let islem = 0; const yeni = {};
      for (const s of hep) { const p = px(s), eski = (K.p[s] || 0) * (p ?? son[s] ?? 0), hedef = p ? (w[s] || 0) * d : 0; if (p && tip === "g" && Math.abs(hedef - eski) < 0.02 * d && hedef > 0) { yeni[s] = K.p[s]; continue; } islem += Math.abs(hedef - eski); if (hedef > 0) yeni[s] = hedef / p; }
      const m = islem * MAL, yat = Object.entries(yeni).reduce((a, [s, ad]) => a + ad * px(s), 0); K = { nakit: d - yat - m, p: yeni }; devir += islem / d;
    }
    const k = deger("c"); for (const s of Object.keys(K.p)) { const i = V.get(s).ix.get(t); if (i != null) son[s] = V.get(s).m[i].c; } R.push(k / onceki - 1); onceki = k;
  }
  return { R, devir: devir / (gunler.length / 365) };
}
const olc = r => { const n = r.length, o = r.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(r.reduce((a, b) => a + (b - o) ** 2, 0) / n); let e = 1, z = 1, dd = 0; for (const x of r) { e *= 1 + x; z = Math.max(z, e); dd = Math.min(dd, e / z - 1); } return { yil: e ** (365 / n) - 1, sh: s ? o / s * Math.sqrt(365) : 0, dd }; };
const bol = Math.round(gunler.length * 0.6), uc = [0, 1, 2].map(j => [Math.floor(j * gunler.length / 3), Math.floor((j + 1) * gunler.length / 3)]);
function pSh(a, b, n = 4000) { const L = 28, m = a.length; let z = 20261220, k = 0; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = [], y = []; while (x.length < m) { const s = (r() * m) | 0; for (let j = 0; j < L && x.length < m; j++) { x.push(a[(s + j) % m]); y.push(b[(s + j) % m]); } } if (olc(x).sh - olc(y).sh <= 0) k++; } return (k + 1) / (n + 1); }
const C = {}; for (const [k, [, tip, f]] of Object.entries(KURAL)) C[k] = kos(tip, f);
const bR = C.BTC.R, bT = olc(bR.slice(bol)), bO = olc(bR.slice(0, bol)), bU = uc.map(([a, b]) => olc(bR.slice(a, b)).sh), S = Object.entries(KURAL).map(([k, [ad, , , taban]]) => { const R = C[k].R, T = olc(R.slice(bol)), O = olc(R.slice(0, bol)), U = uc.map(([a, b]) => olc(R.slice(a, b)).sh); return { k, ad, taban: !!taban, ...T, ogSh: O.sh, ogYil: O.yil, U, devir: C[k].devir, tum: olc(R), p: taban ? null : pSh(R.slice(bol), bR.slice(bol)) }; });
const A = S.filter(x => !x.taban).sort((a, b) => a.p - b.p); let e = -1; A.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / A.length) e = i; }); A.forEach((x, i) => { x.bh = i <= e; x.gecer = x.sh >= bT.sh + 0.2 && Math.abs(x.dd) <= 0.7 * Math.abs(bT.dd) && x.yil > 0 && x.ogSh >= bO.sh && x.U.filter((u, j) => u >= bU[j]).length >= 2 && x.U.every((u, j) => u >= bU[j] - 0.3) && x.bh; });
const y = v => (v * 100).toFixed(0); for (const x of S) console.log(`${x.gecer ? "✅" : x.taban ? "= " : "· "} ${x.k.padEnd(10)} test yıl%${y(x.yil)} Sh ${x.sh.toFixed(2)} dd%${y(x.dd)} | öğr yıl%${y(x.ogYil)} Sh ${x.ogSh.toFixed(2)} | üç ${x.U.map(u => u.toFixed(2)).join("/")} | tüm yıl%${y(x.tum.yil)} dd%${y(x.tum.dd)} | devir ${x.devir.toFixed(0)} | p ${x.p?.toFixed(3) ?? "—"}${x.bh ? "*" : ""}`);
console.log("test başlangıcı", new Date(gunler[bol]).toISOString().slice(0, 10));
const yol = KOK + "../docs/veri/olcum.json", O = JSON.parse(readFileSync(yol, "utf8")), r4 = v => +v.toFixed(4); O.tur2 = { not: `Son dönem: ${new Date(gunler[bol]).toLocaleDateString("tr-TR")} sonrası · yalnız spot · işlem başına maliyet %0,15`, sonuc: S.map(x => ({ k: x.k, ad: x.ad, taban: x.taban, yil: r4(x.yil), sh: r4(x.sh), dd: r4(x.dd), ogSh: r4(x.ogSh), p: x.p && r4(x.p), gecer: !!x.gecer })) }; writeFileSync(yol, JSON.stringify(O, null, 1));
