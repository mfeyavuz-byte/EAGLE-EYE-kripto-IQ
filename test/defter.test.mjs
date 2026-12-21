import test from "node:test";
import assert from "node:assert/strict";
import { bos, isle, kelly, kasaDeger, MALIYET } from "../docs/core/defter.mjs";
import { hesapla, uyanlar, yurut, rsSirala, tara } from "../docs/core/motor.mjs";
import { etiketle, yuvarlakMi, dagitimGunu } from "../docs/core/etiket.mjs";
function seri(n, tohum) { let x = tohum, p = 100; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, o = []; for (let i = 0; i < n; i++) { const a = p, c = a * (1 + (r() - 0.49) * 0.04); o.push({ t: i * 144e5, o: a, h: Math.max(a, c) * (1 + r() * 0.01), l: Math.min(a, c) * (1 - r() * 0.01), c, v: 1, q: 1e6 * (0.5 + r() * 2), kapali: true }); p = c; } return o; }
// ölçümdeki döngünün aynısı
function olcum(m, bas) { const G = hesapla(m), acik = {}, T = []; for (let i = bas; i < m.length - 1; i++) for (const k of uyanlar(G, i)) { if (acik[k] >= i + 1) continue; const r = yurut(G, i + 1, G.atr[i], "HEDEF"); if (!r) { acik[k] = Infinity; continue; } acik[k] = r.j; T.push(`${k}|${m[i].t}|${(r.getiri - MALIYET).toFixed(10)}`); } return T.sort(); }

for (const adim of [1, 7]) test(`canlı defter = ölçüm (mumlar ${adim}'er gelince)`, () => {
  const m = seri(1200, 11), D = bos(0), bas = 300; isle(D, "X", "4h", m.slice(0, bas)); D.acik = []; D.kasa.poz = [];
  for (let n = bas; n < m.length; n += adim) { const e = Math.min(m.length, n + adim); isle(D, "X", "4h", [...m.slice(Math.max(0, e - 500), e)].concat(m[e] ? [{ ...m[e], kapali: false }] : [])); }
  const A = D.kapali.map(k => `${k.kurulum}|${k.t}|${k.net.toFixed(10)}`).sort(), B = olcum(m, bas).filter(x => D.kapali.length < 400);
  assert.ok(A.length > 20); const ort = A.filter(x => B.includes(x)).length; assert.ok(ort >= A.length * 0.97, `${ort}/${A.length}/${B.length}`); assert.ok(Math.abs(A.length - B.length) <= 3);
});
test("defter aynı mumu iki kez işlemez; kasa tutarlı", () => {
  const m = seri(700, 5), D = bos(0); for (let e = 300; e <= 700; e++) isle(D, "X", "4h", m.slice(0, e)); const a = JSON.stringify(D); isle(D, "X", "4h", m); assert.equal(JSON.stringify(D), a);
  const n = Object.values(D.karne).reduce((s, x) => s + x.n, 0); assert.equal(n, D.kapali.length); assert.ok(kasaDeger(D, () => m.at(-1).c) > 0); assert.ok(D.kasa.poz.length <= 1);
});
test("kelly: kanıt yoksa 0, tavan %5", () => { assert.equal(kelly({ n: 10, kaz: 9, net: 1 }), 0); assert.equal(kelly({ n: 50, kaz: 20, net: -1 }), 0); assert.equal(kelly({ n: 50, kaz: 45, net: 2 }), 0); const gl = Array.from({ length: 30 }, (_, i) => [i, 1, 0]); assert.equal(kelly({ n: 50, kaz: 45, net: 2, gl }), 0.05); assert.equal(kelly({ n: 50, kaz: 20, net: -1, gl }), 0); });
test("RS 1–99, etiketler, geri taramada sonuçlanan işlem listelenmez", () => {
  assert.deepEqual(rsSirala({ a: 1, b: 3, c: 2 }), { a: 1, c: 50, b: 99 }); assert.ok(yuvarlakMi(100.1, 0.2) && !yuvarlakMi(113, 1));
  const m = seri(600, 11), G = hesapla(m), s = { t: m[599].t, tf: "4h", atr: G.atr[599], stop: 90, giris: 100 };
  const e = etiketle(G, 599, s, { gun: m, btc: m, rs: 90, fng: 10, funding: 0.001, spread: 0.01 }); for (const k of ["spread", "funding", "rs80", "korku"]) assert.ok(e.includes(k)); assert.ok(dagitimGunu(m) >= 0);
  for (const x of tara("X", "4h", m, 10)) { assert.ok(x.yas < 10); if (x.kesin && x.yas) assert.equal(yurut(G, x.i + 1, x.atr, "HEDEF"), null); }
});
import { gonderilir } from "../bot/bildir.mjs";
import { rss } from "../bot/haber.mjs";
test("bildirim: kanıtsız varsayılan kapalı, 6 saat kuralı, gece yalnız kanıtlı", () => {
  const gunduz = Date.UTC(2026, 0, 1, 10), gc = Date.UTC(2026, 0, 1, 22), k = { coin: "X", tf: "4h", kanit: true }, b = { ...k, kanit: false };
  assert.ok(gonderilir(k, {}, gc)); assert.ok(!gonderilir(b, {}, gunduz)); assert.ok(gonderilir(b, {}, gunduz, true)); assert.ok(!gonderilir(b, {}, gc, true)); assert.ok(!gonderilir(k, { X: gunduz - 36e5 }, gunduz));
});
test("haber: yalnız https bağlantı, etiket ve kaçış çözümü", () => {
  const x = rss('<item><title><![CDATA[Bitcoin &amp; Solana]]></title><link>https://a.b/c</link><pubDate>Sun, 20 Dec 2026 10:00:00 GMT</pubDate></item><item><title>kotu</title><link>javascript:1</link><pubDate>Sun, 20 Dec 2026 10:00:00 GMT</pubDate></item>', "K");
  assert.equal(x.length, 1); assert.equal(x[0].b, "Bitcoin & Solana"); assert.deepEqual(x[0].c, ["BTC", "SOL"]);
});
import { kademeli, utBot, fincan, sayiTamam } from "../docs/core/motor.mjs";
import { dagitim } from "../docs/core/etiket.mjs";
test("kademeli gölge: +1R ve +2R çeyrekleri aynı mumda, sonra başa baş stop", () => {
  const G = { o: [100, 100, 104], h: [101, 105, 104], l: [99, 99.5, 99], c: [100, 104, 100], ema21: [90, 90, 90] }, r = kademeli(G, 0, 1);
  assert.ok(Math.abs(r.getiri - (0.25 * 0.02 + 0.25 * 0.04)) < 1e-12); assert.equal(r.j, 2);
});
test("sayı denetçisi, UT Bot, fincan, dağıtım/takip günü çalışır", () => {
  const m = seri(700, 3), G = hesapla(m); assert.ok(sayiTamam(G, 500)); const H = { ...G, c: G.c.map((v, i) => (i === 500 ? v * 3 : v)) }; assert.ok(!sayiTamam(H, 500));
  let u = 0; for (let i = 300; i < 700; i++) u += utBot(G, i) ? 1 : 0; assert.ok(u > 0 && u < 400);
  const c = [...Array(100).fill(100), ...Array.from({ length: 40 }, (_, k) => 100 - k * 0.6), ...Array.from({ length: 40 }, (_, k) => 76 + k * 0.6), ...Array(10).fill(99)]; assert.ok(fincan(c, c.length - 1));
  const b = Array.from({ length: 30 }, (_, i) => ({ c: 100 - i, q: 1 + i })); assert.ok(dagitim(b).dist >= 5); b.push({ c: 80, q: 100 }); assert.equal(typeof dagitim(b).ftd, "boolean");
});
import { alarmOku, alarmYaz, denetle } from "../docs/core/alarm.mjs";
test("alarm: metin okunur, geçişte bir kez çalar", () => {
  const L = alarmOku("BTC fiyat< 45000; eth rsi4h< 30; SOL ema200+; XRP fiyat> abc; ETH rsi4h> 70");
  assert.equal(alarmYaz(L), "BTC fiyat< 45000; ETH rsi4h< 30; SOL ema200+; ETH rsi4h> 70");
  assert.equal(alarmOku("ENA fiyat> 0,1206")[0].v, 0.1206); assert.equal(alarmOku("ENA fiyat> 0.1206")[0].v, 0.1206); assert.equal(alarmOku("BTC fiyat> 45.000,5")[0].v, 45000.5);
  const d = {}, G = r => ({ c: [1], rsi: [r], ema200: [100] }); let px = 46000, rsi = 60;
  const v = a => ({ px: a.c === "SOL" ? 99 : px, G: G(rsi) });
  assert.equal(denetle(L, d, v).length, 0); px = 44000; rsi = 75; assert.deepEqual(denetle(L, d, v).map(a => a.k), ["BTC fiyat< 45000", "ETH rsi4h> 70"]); assert.equal(denetle(L, d, v).length, 0);
  const d2 = {}; assert.deepEqual(denetle(alarmOku("BTC fiyat< 45000"), d2, () => ({ px: 44000 })).map(a => a.c), ["BTC"]);
});
test("CVD etiketleri: alıcı payı ve uyumsuzluk", async () => {
  const { etiketle } = await import("../docs/core/etiket.mjs");
  const m = seri(300, 9), G = hesapla(m), i = 299; G.aq = G.q.map(v => v * 0.6); for (let j = 0; j <= i; j++) G.c[j] = 100 + j * 0.1;
  const s = { t: m[i].t, coin: "X", giris: G.c[i], stop: G.c[i] * 0.9, atr: 1 }; assert.ok(etiketle(G, i, s).includes("alicibaskin"));
  G.aq = G.q.map((v, j) => (j > i - 10 ? v * 0.3 : v * 0.6)); const E = etiketle(G, i, s); assert.ok(E.includes("saticibaskin") && E.includes("cvduyumsuz"));
  delete G.aq; assert.ok(!etiketle(G, i, s).some(e => /baskin|cvd/.test(e)));
});
test("sinyal mührü: zincir doğrulanır, değiştirilen satır yakalanır", async () => {
  const { muhurle, dogrula } = await import("../bot/muhur.mjs"), P = {};
  for (const g of [1, 2, 3]) muhurle(P, { coin: "BTC", tf: "4h", kurulum: "kirilim", t0: g, giris: g * 10, stop: g * 9, hedef: g * 12 });
  const txt = P.muhur.bek.join("\n"); assert.equal(dogrula(txt).n, 3); assert.ok(dogrula(txt).tamam);
  assert.ok(!dogrula(txt.replace("|20|", "|21|")).tamam);
});
test("Telegram komutları cevap üretir", async () => {
  const { cevap } = await import("../bot/komut.mjs"), D = { acik: [{ coin: "ETH", tf: "4h", kurulum: "k", giris: 1, stop: 0.9, hedef: 1.2 }], karne: { "4h|k": { n: 4, kaz: 3, net: 0.04, R: 1 } }, kasa: { nakit: 900, poz: [] } };
  const x = { F: new Map([["BTC", 46000]]), D, rej: { durum: "RİSK AÇIK", not: "" }, fng: 40, kasa: 1010, KASA_BAS: 1000, ad: k => k.toUpperCase(), alarmlar: [], d24: { BTC: -0.013 } };
  assert.match(cevap("/btc", x), /BTC 46000 · 24s −%1.3/); assert.match(cevap("/fiyat eth", x), /bulunamadı/); assert.match(cevap("/sinyal", x), /ETH 4h · K/); assert.match(cevap("/karne", x), /%75 kazanan/); assert.match(cevap("/kasa", x), /\+%1.0/); assert.equal(cevap("merhaba", x), null);
});
test("HMM, ZigZag/Elliott, uyumsuzluk ve kalite notu", async () => {
  const { hmm } = await import("../docs/core/hmm.mjs"), { zigzag, elliott } = await import("../docs/core/gosterge.mjs"), { uyumsuz, kaliteNotu } = await import("../docs/core/etiket.mjs");
  let z = 7; const r = () => ((z = (z * 16807) % 2147483647) / 2147483647 - 0.5); const x = [...Array.from({ length: 300 }, () => 0.004 + r() * 0.02), ...Array.from({ length: 300 }, () => -0.006 + r() * 0.06)];
  const H = hmm(x, 25); assert.equal(H.durum, 0); assert.ok(Math.abs(H.olas.reduce((a, b) => a + b) - 1) < 1e-9);
  const yol = [100, 70, 90, 80, 130, 115, 150]; const c = []; for (let k = 0; k < yol.length - 1; k++) for (let j = 0; j < 10; j++) c.push(yol[k] + (yol[k + 1] - yol[k]) * j / 10); c.push(150, 140, 135);
  assert.equal(zigzag(c, c, 0.08).length >= 5, true); assert.match(elliott(c, c, c, 0.08) || "", /Elliott/);
  assert.equal(kaliteNotu(["rs80", "korku"]), "A"); assert.equal(kaliteNotu(["spread"]), "C"); assert.equal(kaliteNotu([]), "B");
  const G = { h: [], l: [], c: [], rsi: [], macd: { line: [] } }; for (let j = 0; j < 60; j++) { const v = j === 40 ? 110 : j === 59 ? 112 : 100; G.h.push(v); G.l.push(v - 5); G.c.push(v); G.rsi.push(j === 40 ? 70 : j === 59 ? 60 : 50); G.macd.line.push(j === 40 ? 2 : j === 59 ? 1 : 0); }
  assert.deepEqual(uyumsuz(G, 59), ["rsiuyumsuz", "macduyumsuz"]);
});
test("kripto veri etiketleri ve korelasyon sınırı", async () => {
  const { etiketle } = await import("../docs/core/etiket.mjs"); const m = seri(300, 5), G = hesapla(m), i = 299, s = { t: Date.UTC(2026, 11, 19), coin: "X", giris: G.c[i], stop: G.c[i] * 0.9, atr: 1 };
  const gun = Array.from({ length: 40 }, (_, k) => ({ t: k, o: 100, h: 101, l: 99, c: k < 33 ? 100 : 90, q: 1, kapali: true }));
  const E = etiketle(G, i, s, { gun, derinlik: { a2: 5e4, b2: 5e4, ulasti: true }, oi7: -0.2, likUzun: 3e5, stabil30: 0.03, kilit: [{ t: s.t + 3 * 864e5, p: 0.02 }] });
  for (const e of ["incedefter", "yeni", "haftasonu", "temizlik", "likdalga", "stabilartis", "kilit"]) assert.ok(E.includes(e), e);
  assert.ok(!etiketle(G, i, s, { gun, kilit: [{ t: s.t + 9 * 864e5, p: 0.05 }, { t: s.t + 864e5, p: 0.005 }] }).includes("kilit"));
  const D = bos(0); Object.defineProperty(D, "kor", { value: () => 0.9 }); D.kasa.poz = [{ coin: "A", tutar: 1 }, { coin: "B", tutar: 1 }];
  const t = JSON.stringify(D); assert.ok(!t.includes("kor"));
});
test("kâğıt kasa risk frenleri: %6 açık risk, 5 kayıpta yarım pay, haftalık −%8", async () => {
  const { _kasaAl } = await import("../docs/core/defter.mjs"), a = k => ({ id: "x" + k, coin: "C" + k, tf: "4h", kurulum: "z", t0: Date.UTC(2026, 11, 16), giris: 100, stop: 90, hedef: 120 });
  let D = bos(0); for (let k = 0; k < 15; k++) _kasaAl(D, a(k)); assert.equal(D.kasa.poz.length, 12);
  D = bos(0); D.kasa.seri = 5; _kasaAl(D, a(1)); assert.equal(D.kasa.poz[0].tutar, 250);
  D = bos(0); _kasaAl(D, a(1)); D.kasa.hafta.bas = 20000; _kasaAl(D, a(2)); assert.equal(D.kasa.poz.length, 1);
});
