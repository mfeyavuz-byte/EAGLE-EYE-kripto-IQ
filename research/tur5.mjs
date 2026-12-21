// 5. tur — vadeli model, uzun + kısa. Ön kayıt: research/ON-KAYIT-TUR5.md. Çalıştır: node research/tur5.mjs [1d 4h 1h]
import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { evrenMi, TF_MS } from "../docs/core/veri.mjs";
import { hesapla, KURULUMLAR, ISINMA } from "../docs/core/motor.mjs";
import { KISA, V, uyanlarV, yurutV, kaldirac, netV } from "../docs/core/vadeli.mjs";
import { sma } from "../docs/core/gosterge.mjs";

const GUN = 864e5, HF = 7 * GUN, SON = Date.UTC(2026, 11, 20), BAS = { "1d": Date.UTC(2020, 0, 1), "4h": Date.UTC(2020, 0, 1), "1h": Date.UTC(2023, 0, 1) }, HACIM = 1e7, TIP = ["HEDEF", "IZ"];
const DIR = process.env.VADELI_DIR || join(tmpdir(), "kriptoiq-vadeli"); mkdirSync(DIR, { recursive: true });
const tfler = process.argv.slice(2).length ? process.argv.slice(2) : ["1d", "4h", "1h"], KOK = new URL(".", import.meta.url).pathname;
const bekle = ms => new Promise(r => setTimeout(r, ms));
const kapi = {}; let dur = 0;   // sıralı kapı: istekler arası boşluk + ağırlık/429 freni
async function fapi(yol, aralik) { const kp = yol.split("?")[0];   // funding ve mum sınırları ayrı → iki kapı yan yana
  for (let k = 0; k < 8; k++) {
    await (kapi[kp] = (kapi[kp] || Promise.resolve()).then(async () => { const w = dur - Date.now(); await bekle(w > 0 ? w : aralik); }));
    try { const r = await fetch("https://fapi.binance.com" + yol, { signal: AbortSignal.timeout(20000) }), w = +(r.headers.get("x-mbx-used-weight-1m") || 0);
      if (w > 1900) dur = Date.now() + 20000;
      if (r.ok) return await r.json();
      if (r.status === 429 || r.status === 418 || r.status === 403) { dur = Date.now() + 1000 * Math.max(60, +(r.headers.get("retry-after") || 60)); continue; }
      if (r.status === 400) return [];
    } catch {} await bekle(1000 * (k + 1));
  }
  throw new Error("fapi " + yol);
}
const yaz = (f, a) => { writeFileSync(f + ".y", new Uint8Array(new Float64Array(a).buffer)); renameSync(f + ".y", f); };
const oku = f => { const b = readFileSync(f); return new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
async function mum(s, tf) {
  const f = join(DIR, `${s}_${tf}.bin`);
  if (!existsSync(f)) { const a = []; for (let t = BAS[tf] - ISINMA * TF_MS[tf]; t < SON;) { const j = await fapi(`/fapi/v1/klines?symbol=${s}&interval=${tf}&startTime=${t}&endTime=${SON - 1}&limit=1000`, 135); for (const k of j) if (+k[6] < SON) a.push(+k[0], +k[1], +k[2], +k[3], +k[4], +k[7]); if (j.length < 1000) break; t = +j.at(-1)[0] + TF_MS[tf]; } yaz(f, a); }
  const a = oku(f), o = []; for (let i = 0; i < a.length; i += 6) o.push({ t: a[i], o: a[i + 1], h: a[i + 2], l: a[i + 3], c: a[i + 4], q: a[i + 5] }); return o;
}
async function fonlama(s, ilk) {
  const f = join(DIR, `${s}_fon.bin`);
  if (!existsSync(f)) { const a = []; for (let t = ilk; t < SON;) { const j = await fapi(`/fapi/v1/fundingRate?symbol=${s}&startTime=${t}&endTime=${SON - 1}&limit=1000`, 640); for (const x of j) a.push(+x.fundingTime, +x.fundingRate); if (j.length < 1000) break; t = +j.at(-1).fundingTime + 1; } yaz(f, a); }
  const a = oku(f), t = [], c = [0]; for (let i = 0; i < a.length; i += 2) { t.push(a[i]); c.push(c.at(-1) + a[i + 1]); }
  const yer = x => { let l = 0, h = t.length; while (l < h) { const m = (l + h) >> 1; if (t[m] <= x) l = m + 1; else h = m; } return l; };
  return { var: t.length > 0, al: (a, b) => c[yer(b)] - c[yer(a)] };   // (a, b] arasında ödenen toplam oran
}
async function havuz(L, n, fn) { const q = [...L]; await Promise.all(Array.from({ length: n }, async () => { for (let x; (x = q.shift()) != null;) await fn(x); })); }

const bilgi = await fapi("/fapi/v1/exchangeInfo", 100), sem = bilgi.symbols.filter(x => x.quoteAsset === "USDT" && x.contractType === "PERPETUAL" && evrenMi(x.symbol)).map(x => x.symbol);
console.log(`vadeli USDT: ${sem.length} (${bilgi.symbols.filter(x => sem.includes(x.symbol) && x.status !== "TRADING").length} kapanmış)`);
const gunluk = new Map(); await havuz(sem, 6, async s => gunluk.set(s, await mum(s, "1d")));
const btc = gunluk.get("BTCUSDT"), b200 = sma(btc.map(x => x.c), 200), bg = new Map(btc.map((x, i) => [x.t, i]));
const boga = t => { const i = bg.get(Math.floor(t / GUN) * GUN - GUN); return i == null || b200[i] == null ? null : btc[i].c > b200[i]; };
const likit = new Map(); for (const [s, d] of gunluk) { const a = sma(d.map(x => x.q), 30), M = new Set(); d.forEach((x, i) => { if (i >= 59 && a[i] >= HACIM) M.add(x.t); }); if (M.size) likit.set(s, M); }
const fon = new Map(); console.log("likit:", likit.size, "· funding ve mumlar yan yana indiriliyor");
const gerek = tf => [...likit].filter(([, M]) => [...M].some(t => t >= BAS[tf] - GUN)).map(x => x[0]);
await Promise.all([havuz([...likit.keys()], 4, async s => fon.set(s, await fonlama(s, BAS["1d"]))), havuz(tfler.filter(tf => tf !== "1d").flatMap(tf => gerek(tf).map(s => [s, tf])), 8, async ([s, tf]) => { await mum(s, tf); })]); console.log("veri tamam");
const T = []; let fonsuz = 0;
for (const tf of tfler) {
  const L = [...likit].filter(([, M]) => [...M].some(t => t >= BAS[tf] - GUN)).map(x => x[0]), n0 = T.length;
  await havuz(L, 6, async s => {
    const m = await mum(s, tf); if (m.length < ISINMA + 50) return; const G = hesapla(m), acik = {}, M = likit.get(s), F = fon.get(s); if (!F.var) { fonsuz++; return; }
    for (let i = ISINMA; i < m.length - 1; i++) {
      const t = m[i + 1].t; if (t < BAS[tf] || t - m[i].t !== TF_MS[tf] || !M.has(Math.floor(t / GUN) * GUN - GUN)) continue;
      for (const [k, yon] of uyanlarV(G, i)) for (const tip of TIP) {
        const a = k + tip; if (acik[a] >= i + 1) continue; const r = yurutV(G, i + 1, G.atr[i], tip, yon); if (!r) { acik[a] = Infinity; continue; } acik[a] = r.j;
        const d = 2 * G.atr[i] / r.giris, L0 = kaldirac(d), t2 = m[r.j].t + TF_MS[tf], f = F.al(t, t2); if (L0 < 0.3) continue;
        const x = netV(r, L0, yon, f); T.push({ tf, k, yon, tip, s, t, t2, d, L: L0, f, ters: r.ters, ham: r.getiri, net: x.net, tas: x.tasfiye, boga: boga(t) });
      }
    }
  });
  console.log(`${tf}: ${L.length} sözleşme · ${T.length - n0} işlem`);
}
const top = x => x.reduce((a, b) => a + b, 0), ort = x => x.length ? top(x) / x.length : null, kaz = x => x.length ? x.filter(t => t.net > 0).length / x.length : null;
function pDeger(x, N = 4000) {
  const W = new Map(); for (const t of x) { const w = Math.floor(t.t / HF), a = W.get(w) || [0, 0]; a[0] += t.net; a[1]++; W.set(w, a); }
  const A = [...W.values()]; if (A.length < 8) return 1; let z = 20261221, kotu = 0; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < N; n++) { let s = 0; for (let i = 0; i < A.length; i++) s += A[(r() * A.length) | 0][0]; if (s <= 0) kotu++; } return (kotu + 1) / (N + 1);
}
const bol = tf => BAS[tf] + (SON - BAS[tf]) * 0.6;
function olc(ad, x) { const { tf } = ad; x.sort((a, b) => a.t - b.t); const og = x.filter(t => t.t2 <= bol(tf)), te = x.filter(t => t.t >= bol(tf)), n = v => v.map(t => t.net);
  return { ...ad, n: x.length, nT: te.length, og: ort(n(og)), te: ort(n(te)), hamT: ort(te.map(t => t.ham)), fonT: ort(te.map(t => -t.yon * t.f)), kazT: kaz(te), tas: x.filter(t => t.tas).length, p: pDeger(te),
    ucluk: [0, 1, 2].map(j => ort(n(x.filter(t => Math.min(2, Math.floor((t.t - BAS[tf]) / ((SON - BAS[tf]) / 3))) === j)))) }; }
const A = [], B = [];
for (const tf of tfler) for (const tip of TIP) {
  for (const k of [...Object.keys(KURULUMLAR), ...Object.keys(KISA)]) { const x = T.filter(t => t.tf === tf && t.k === k && t.tip === tip); if (x.length) A.push(olc({ tf, k, tip, yon: KISA[k] ? -1 : 1 }, x)); }
  for (const yon of [1, -1]) B.push(olc({ tf, k: yon > 0 ? "UZUN·BOĞA" : "KISA·AYI", tip, yon }, T.filter(t => t.tf === tf && t.tip === tip && t.yon === yon && t.boga === (yon > 0))));
}
const sira = [...A, ...B].sort((a, b) => a.p - b.p), M = Math.max(72, sira.length); let e = -1; sira.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / M) e = i; }); sira.forEach((x, i) => { x.gecer = i <= e && x.nT >= 30 && x.te >= 0.005 && x.kazT >= 0.52 && x.og > 0 && x.ucluk.every(u => u > 0); });
const y = v => v == null ? "—" : (v * 100).toFixed(2);
for (const x of [...A, ...B]) console.log(`${x.gecer ? "✅" : "·"} ${x.tf} ${x.k}/${x.tip} n${x.n}(${x.nT}) öğr ${y(x.og)} test ${y(x.te)} (ham ${y(x.hamT)}, fon ${y(x.fonT)}) kaz ${y(x.kazT)} üç ${x.ucluk.map(y).join("/")} tas ${x.tas} p ${x.p.toFixed(3)}`);

// C — hesap simülasyonu (gerçekleşen özsermaye). kaydir: işlem sonucundan (R cinsinden) düşülen ortalama
function kasa(X, risk, tavan, kaydir = 0) {
  let E = 1, tepe = 1, dd = 0, n = 0, tas = 0, gun = -1, gb = 1, haf = -1, hb = 1; const P = [], yol = [];
  const kapat = t => { P.sort((a, b) => a.t2 - b.t2); while (P.length && P[0].t2 <= t) { const p = P.shift(); E += p.kar; tepe = Math.max(tepe, E); dd = Math.max(dd, 1 - E / tepe); yol.push([p.t2, E]); } };
  for (const x of X) { kapat(x.t); if (E <= 0.01) break;
    const g = Math.floor(x.t / GUN), h = Math.floor((x.t + 3 * GUN) / HF); if (g !== gun) { gun = g; gb = E; } if (h !== haf) { haf = h; hb = E; }
    if (E / gb - 1 <= V.GUN || E / hb - 1 <= V.HAFTA || P.length >= V.ENCOK || P.some(p => p.s === x.s)) continue;
    const L = kaldirac(x.d, tavan); if (L < 1) continue; const nom = Math.min(risk * E / x.d, V.HESAP * E - top(P.map(p => p.nom)), (V.TEMINAT * E - top(P.map(p => p.nom / p.L))) * L, (V.TOPRISK * E - top(P.map(p => p.nom * p.d))) / x.d); if (nom < 0.001 * E) continue;
    const r = netV({ ters: x.ters, getiri: x.ham }, L, x.yon, x.f); n++; if (r.tasfiye) tas++; P.push({ s: x.s, t2: x.t2, nom, L, d: x.d, kar: nom * (r.net - kaydir * x.d) }); }
  kapat(Infinity); return { son: E - 1, dd, n, tas, yol };
}
let C = null; if (tfler.includes("4h") && tfler.includes("1d")) {
  const X = T.filter(t => t.tip === "HEDEF" && t.tf !== "1h" && kaldirac(t.d) >= 1).sort((a, b) => a.t - b.t || (a.s < b.s ? -1 : 1)), og = X.filter(t => t.t2 <= bol("4h")), te = X.filter(t => t.t >= bol("4h")), kay = ort(og.map(t => t.net / t.d));
  const yuz = (z, kd, r) => { const D = []; for (let b = BAS["4h"]; b + 365 * GUN <= bol("4h"); b += 30.44 * GUN) D.push(kasa(z.filter(t => t.t >= b && t.t2 <= b + 365 * GUN), r, V.TAVAN, kd).dd); D.sort((a, b) => a - b); return D[Math.min(D.length - 1, Math.ceil(D.length * 0.95) - 1)]; };
  const risk = [0.0025, 0.005, 0.0075, 0.01, 0.015, 0.02].map(r => { const t = kasa(te, r, V.TAVAN); return { r, dd0: yuz(og, kay, r), ddHam: yuz(og, 0, r), teSon: t.son, teDd: t.dd, n: t.n }; }), sec = [...risk].reverse().find(x => x.dd0 <= 0.2)?.r ?? 0.0025;
  const tavan = [3, 5, 10, 20].map(L => { const o = kasa(og, sec, L), t = kasa(te, sec, L); return { L, ogTas: o.tas, ogN: o.n, teSon: t.son, teDd: t.dd, teTas: t.tas, teN: t.n }; });
  C = { ortR: kay, ortRT: ort(te.map(t => t.net / t.d)), sec, risk, tavan }; console.log("C ort R öğr/test", kay.toFixed(3), C.ortRT.toFixed(3)); for (const x of risk) console.log(`risk %${x.r * 100}: dd95 kenarsız ${y(x.dd0)} ham ${y(x.ddHam)} | test ${y(x.teSon)} dd ${y(x.teDd)} n ${x.n}`); for (const x of tavan) console.log(`tavan ${x.L}x: öğr tas ${x.ogTas}/${x.ogN} · test ${y(x.teSon)} dd ${y(x.teDd)} tas ${x.teTas}/${x.teN}`); console.log("SEÇİLEN RİSK", sec); }
console.log("fonsuz", fonsuz);
const CIKTI = KOK + "../docs/veri/olcum.json", once = JSON.parse(readFileSync(CIKTI, "utf8"));
if (tfler.length === 3) writeFileSync(CIKTI, JSON.stringify({ ...once, tur5: { tarih: "2026-12-20", not: "Vadeli model: uzun + kısa, gerçek funding, tasfiye. Ön kayıt: research/ON-KAYIT-TUR5.md", evren: likit.size, kurulum: A, rejim: B, kasa: C } }, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? +v.toFixed(5) : v), 1));
