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
test("kelly: kanıt yoksa 0, tavan %5", () => { assert.equal(kelly({ n: 10, kaz: 9, net: 1 }), 0); assert.equal(kelly({ n: 50, kaz: 20, net: -1 }), 0); assert.equal(kelly({ n: 50, kaz: 45, net: 2 }), 0.05); });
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
