// 4. tur: kayan pencere + evren temizliği — ön kayıt research/ON-KAYIT-TUR4.md. Çalıştır: node research/tur4.mjs
// Veri önbelleği VERI_DIR (varsayılan: geçici klasör). Çıktı: docs/veri/olcum.json + ekrana özet.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { iste, gecmis, evrenMi, TF_MS } from "../docs/core/veri.mjs";
import { hesapla, uyanlar, yurut, KURULUMLAR, ISINMA } from "../docs/core/motor.mjs";
import { sma } from "../docs/core/gosterge.mjs";

const GUN = 864e5, SON = process.env.SON ? Date.parse(process.env.SON) : Date.UTC(2026, 11, 20), BAS = { "1d": Date.UTC(2018, 0, 1), "4h": Date.UTC(2020, 0, 1), "1h": Date.UTC(2023, 0, 1), "15m": Date.UTC(2025, 6, 1) };
const MALIYET = 0.003, HACIM = 1e7, TIP = ["HEDEF", "IZ"], DIR = process.env.VERI_DIR || join(tmpdir(), "kriptoiq-veri"); mkdirSync(DIR, { recursive: true });
const tfler = process.argv.slice(2).length ? process.argv.slice(2) : ["1d", "4h", "1h"], KOK = new URL(".", import.meta.url).pathname;

// 6 sütunlu Float64 önbellek (t o h l c q)
async function al(s, tf) {
  const f = join(DIR, `${s}_${tf}.bin`);
  if (!existsSync(f)) { const m = await gecmis(s, tf, BAS[tf] - ISINMA * TF_MS[tf], SON), a = new Float64Array(m.length * 6); m.forEach((x, i) => a.set([x.t, x.o, x.h, x.l, x.c, x.q], i * 6)); writeFileSync(f, new Uint8Array(a.buffer)); }
  const b = readFileSync(f), a = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), out = [];
  for (let i = 0; i < a.length; i += 6) out.push({ t: a[i], o: a[i + 1], h: a[i + 2], l: a[i + 3], c: a[i + 4], q: a[i + 5], volume: a[i + 5] / a[i + 4] });
  return out;
}
async function havuz(L, n, fn) { const q = [...L]; await Promise.all(Array.from({ length: n }, async () => { for (let x; (x = q.shift()) != null;) await fn(x); })); }

// Eski motor (karşılaştırma tabanı): 4 hane yuvarladığı için fiyat ölçeklenerek ona en iyi koşul verilir
let ESKI = null; const eskiYol = join(KOK, "../../abd-bot/core/engine.mjs");
if (existsSync(eskiYol)) ESKI = await import(pathToFileURL(eskiYol));
function eskiSinyal(m) {
  if (!ESKI || m.length < 260) return () => false;
  const k = 1000 / m.at(-1).c, mm = m.map(x => ({ ts: x.t, open: x.o * k, high: x.h * k, low: x.l * k, close: x.c * k, volume: x.volume })), ed = ESKI.enrichData(mm);
  return i => { if (i < ISINMA) return false; const ham = mm.slice(Math.max(0, i - 120), i + 1), r = ESKI.getSignals(ed.slice(Math.max(0, i - 60), i + 1), ESKI.getHigherTrend(ham), ham); return r?.final === "AL" && r.confidence >= 65; };
}

const bilgi = await iste("/api/v3/exchangeInfo?permissions=SPOT&showPermissionSets=false"), hepsi = bilgi.symbols.filter(x => evrenMi(x.symbol)).map(x => x.symbol);
console.log(`USDT çifti: ${hepsi.length} (${bilgi.symbols.filter(x => evrenMi(x.symbol) && x.status !== "TRADING").length} kapanmış dahil)`);
const gunluk = new Map(), yok = []; await havuz(hepsi, 8, async s => { try { gunluk.set(s, await al(s, "1d")); } catch (e) { yok.push(s); } });
if (yok.length) console.log("günlük veri alınamadı:", yok.join(" "));
const btc = gunluk.get("BTCUSDT"), b200 = sma(btc.map(x => x.c), 200), btcGun = new Map(btc.map((x, i) => [x.t, i]));
const gunIdx = t => btcGun.get(Math.floor(t / GUN) * GUN - GUN);   // t anında BİLİNEN son günlük kapanış
// t anında evrende mi: son 30 TAM günün ort. hacmi ≥ eşik, ≥ 60 gün geçmiş
const likit = new Map(), temiz = new Map(); for (const [s, d] of gunluk) { const a = sma(d.map(x => x.q), 30), M = new Map(), Tz = new Set(); d.forEach((x, i) => { if (i >= 59 && a[i] >= HACIM) M.set(x.t, 1); if (i >= 365 && a[i] >= 2e7) Tz.add(x.t); }); likit.set(s, M); temiz.set(s, Tz); }
const temizMi = (s, t) => temiz.get(s)?.has(Math.floor(t / GUN) * GUN - GUN);
const icinde = (s, t) => likit.get(s)?.has(Math.floor(t / GUN) * GUN - GUN);

const T = [];
for (const tf of tfler) {
  const L = [...likit].filter(([, M]) => [...M.keys()].some(t => t >= BAS[tf] - GUN)).map(x => x[0]), B = await al("BTCUSDT", tf), bi = new Map(B.map((x, i) => [x.t, i])); let t0 = Date.now(), atla = 0;
  await havuz(L, 8, async s => {
    let m; try { m = await al(s, tf); } catch { atla++; return; }
    if (m.length < ISINMA + 50) return;
    const G = hesapla(m), acik = {};
    for (let i = ISINMA; i < m.length - 1; i++) {
      if (m[i + 1].t < BAS[tf] || m[i + 1].t - m[i].t !== TF_MS[tf] || !icinde(s, m[i + 1].t)) continue;
      const K = uyanlar(G, i);
      for (const k of K) for (const tip of TIP) {
        const a = k + tip; if (acik[a] >= i + 1) continue;
        const r = yurut(G, i + 1, G.atr[i], tip); if (!r) { acik[a] = Infinity; continue; }
        acik[a] = r.j; const b0 = bi.get(m[i + 1].t), b1 = bi.get(m[r.j].t), g = gunIdx(m[i + 1].t);
        T.push({ tf, k, tip, s, t: m[i + 1].t, t2: m[r.j].t, net: r.getiri - MALIYET, R: r.R, btc: b0 != null && b1 != null ? B[b1].c / B[b0].o - 1 : null, boga: g != null && b200[g] != null ? btc[g].c > b200[g] : null, tz: temizMi(s, m[i + 1].t) });
      }
    }
  });
  console.log(`${tf}: ${L.length} coin · ${T.filter(x => x.tf === tf).length} işlem · ${atla} veri yok · ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
}

const ort = x => x.length ? x.reduce((a, b) => a + b, 0) / x.length : null, kaz = x => x.length ? x.filter(t => t.net > 0).length / x.length : null;
const kf = x => { const a = x.reduce((s, t) => s + Math.max(0, t.net), 0), z = x.reduce((s, t) => s + Math.max(0, -t.net), 0); return z ? a / z : null; };
// haftalık kümeli bootstrap: aynı haftadaki coinler birlikte hareket eder, bağımsız sayılmaz
function pDeger(x, N = 4000) {
  const W = new Map(); for (const t of x) { const w = Math.floor(t.t / (7 * GUN)), a = W.get(w) || [0, 0]; a[0] += t.net; a[1]++; W.set(w, a); }
  const A = [...W.values()]; if (A.length < 8) return 1;
  let z = 20261220, kotu = 0; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < N; n++) { let s = 0; for (let i = 0; i < A.length; i++) s += A[(r() * A.length) | 0][0]; if (s <= 0) kotu++; }
  return (kotu + 1) / (N + 1);
}
// B — evren temizliği (tur3 ile aynı şablon, grup = temiz)
const S = [], hepsiTe = {}; for (const tf of tfler) for (const k of Object.keys(KURULUMLAR)) for (const tip of TIP) { const bol = BAS[tf] + (SON - BAS[tf]) * 0.6; hepsiTe[tf + k + tip] = ort(T.filter(t => t.tf === tf && t.k === k && t.tip === tip && t.t >= bol).map(t => t.net)); }
for (const tf of tfler) for (const k of Object.keys(KURULUMLAR)) for (const tip of TIP) {
  const x = T.filter(t => t.tf === tf && t.k === k && t.tip === tip && t.tz).sort((a, b) => a.t - b.t); if (!x.length) continue;
  const bol = BAS[tf] + (SON - BAS[tf]) * 0.6, og = x.filter(t => t.t2 < bol), te = x.filter(t => t.t >= bol);
  const ucluk = [0, 1, 2].map(j => ort(x.filter(t => Math.min(2, Math.floor((t.t - BAS[tf]) / ((SON - BAS[tf]) / 3))) === j).map(t => t.net)));
  S.push({ tf, k, tip, n: x.length, nT: te.length, og: ort(og.map(t => t.net)), te: ort(te.map(t => t.net)), kazT: kaz(te), ucluk, p: pDeger(te), hepsiT: hepsiTe[tf + k + tip] });
}
const sira = [...S].sort((a, b) => a.p - b.p), M = Math.max(48, S.length); let esik = -1; sira.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / M) esik = i; }); sira.forEach((x, i) => { x.bh = i <= esik; });
for (const x of S) x.gecer = x.nT >= 30 && x.te >= 0.005 && x.kazT >= 0.52 && x.og > 0 && x.ucluk.every(u => u > 0) && x.te > (x.hepsiT ?? Infinity) && x.bh;
const y = v => v == null ? "—" : (v * 100).toFixed(2);
console.log("B — temiz evren: tf kurulum/çıkış n(test) | öğr% test% kaz% | tüm evren test% | p");
for (const x of S) console.log(`${x.gecer ? "✅" : "· "} ${x.tf} ${(x.k + "/" + x.tip).padEnd(14)} ${x.n}(${x.nT}) | ${y(x.og)} ${y(x.te)} ${((x.kazT || 0) * 100).toFixed(0)} | ${y(x.hepsiT)} | ${x.p.toFixed(3)}`);
// A — kayan pencere: 12 ay öğren, 3 ay test, 3 ay kaydır; öğrenmede ≥ 30 işlem ve ort > 0 olan çiftler seçilir
const AY = 30.44 * GUN, KY = [];
for (const tf of tfler) { const L = T.filter(t => t.tf === tf), P = [], O = [];
  for (let b = BAS[tf]; b + 15 * AY <= SON; b += 3 * AY) { const ob = b + 12 * AY, te = ob + 3 * AY, sec = new Set();
    for (const k of Object.keys(KURULUMLAR)) for (const tip of TIP) { const o = L.filter(t => t.k === k && t.tip === tip && t.t >= b && t.t2 < ob); if (o.length >= 30 && ort(o.map(t => t.net)) > 0) sec.add(k + tip); }
    const x = L.filter(t => sec.has(t.k + t.tip) && t.t >= ob && t.t < te); P.push({ bas: new Date(ob).toISOString().slice(0, 7), sec: sec.size, n: x.length, ort: ort(x.map(t => t.net)) }); O.push(...x); }
  const pz = P.filter(p => p.n), ok = pz.filter(p => p.ort > 0).length; KY.push({ tf, pencere: P.length, n: O.length, ort: ort(O.map(t => t.net)), kaz: kaz(O), pozPay: pz.length ? ok / pz.length : 0, p: pDeger(O), P }); }
const ks = [...KY].sort((a, b) => a.p - b.p); let ke = -1; ks.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / ks.length) ke = i; }); ks.forEach((x, i) => { x.gecer = i <= ke && x.ort >= 0.005 && x.kaz >= 0.52 && x.pozPay >= 0.6; });
console.log("A — kayan pencere:"); for (const x of KY) console.log(`${x.gecer ? "✅" : "· "} ${x.tf} ${x.pencere} pencere · ${x.n} işlem · ort ${y(x.ort)}% · kaz %${((x.kaz || 0) * 100).toFixed(0)} · pozitif pencere %${(x.pozPay * 100).toFixed(0)} · p ${x.p.toFixed(3)}`);
const CIKTI = KOK + "../docs/veri/olcum.json", once = existsSync(CIKTI) ? JSON.parse(readFileSync(CIKTI, "utf8")) : {};
writeFileSync(CIKTI, JSON.stringify({ ...once, tur4: { tarih: new Date(SON).toISOString().slice(0, 10), not: "Kayan pencere (12 ay öğren / 3 ay test) ve temiz evren (≥ 365 gün geçmiş, ≥ 20 Mn$ hacim). Ön kayıt: research/ON-KAYIT-TUR4.md", kayan: KY, temiz: S } }, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? +v.toFixed(5) : v), 1));
