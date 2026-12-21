import test from "node:test"; import assert from "node:assert/strict";
import { C, bosC, isleC, trendYon } from "../docs/core/cekirdek.mjs"; import { hisseMi, evrenMi } from "../docs/core/veri.mjs"; import { ayikla, bos } from "../docs/core/defter.mjs"; import { bosV, isleV, vadeliFiyat, vadeliGerek } from "../docs/core/vadeli-defter.mjs"; import { kiyasEkle, haftaOzet } from "../docs/core/hafta.mjs";
const G = 864e5, P0 = 20458 * G;   // pazartesi
assert.equal(new Date(P0).getUTCDay(), 1);
const gun = (t, egim) => Array.from({ length: 120 }, (_, i) => ({ t: t - (120 - i) * G, c: 100 * (1 + egim * i) })), veri = (t, p, egim, oran = 0.0001) => ({ t, fiy: { BTC: { s: p, v: p }, ETH: { s: p, v: p } }, gun: { BTC: gun(Math.floor(t / G) * G, egim), ETH: gun(Math.floor(t / G) * G, egim) }, fon: Object.fromEntries(C.COIN.map(c => [c, Array.from({ length: 30 }, (_, i) => [Math.floor(t / 288e5) * 288e5 - (29 - i) * 288e5, oran])])) });
test("çekirdek: trend yönü", () => { assert.equal(trendYon(gun(P0, 0.01).map(x => x.c)), 1); assert.equal(trendYon(gun(P0, -0.005).map(x => x.c)), -1); assert.equal(trendYon([1, 2]), null); });
test("çekirdek: ilk karar, fiyat ve funding hesabı elle hesapla aynı", () => {
  const D = bosC(P0 + 1); assert.ok(isleC(D, veri(P0 + 1, 100, 0.01))); const mal = 2 * (2500 * C.M_TREND + 2500 / 1.5 * C.M_FON); assert.ok(Math.abs(D.E - (10000 - mal)) < 1e-6); assert.equal(D.trend.BTC.q, 25);
  isleC(D, veri(P0 + 9 * 36e5, 110, 0.01)); const fon = 1e-4 * 110 * 2 * (2500 / 1.5 / 100 - 25); assert.ok(Math.abs(D.E - (10000 - mal + 2 * 25 * 10 + fon)) < 1e-6, String(D.E));   // spot + vadeli kısa fiyattan etkilenmez, bir funding dilimi işler
  assert.ok(Math.abs(D.E - (C.BAS + D.kar.trend + D.kar.fon + D.kar.mal)) < 1e-6);
});
test("çekirdek: aynı funding iki kez sayılmaz, eksik veri dokunmaz, eksi funding'de taşıma kapanır", () => {
  const D = bosC(P0 + 1); isleC(D, veri(P0 + 1, 100, 0.01)); const v = veri(P0 + 9 * 36e5, 100, 0.01); isleC(D, v); const e = D.E; isleC(D, { ...v, t: v.t + 6e4 }); assert.equal(D.E, e);
  assert.equal(isleC(D, { ...v, fiy: { BTC: { s: 1, v: 1 }, ETH: null } }), false); assert.equal(D.E, e);
  isleC(D, veri(P0 + 7 * G + 1, 100, -0.005, -0.0001)); assert.equal(D.fon.BTC.q, 0); assert.equal(D.trend.BTC.yon, -1); assert.ok(D.olay.some(o => o.ad === "fon" && o.yon === 0));
});
test("hisse tokenları evren dışında, B ile biten kriptolar içeride", () => { for (const c of ["NVDAB", "SOXLB", "TSLAB", "SPYB", "MUB", "TENCENTB"]) assert.ok(hisseMi(c) && !evrenMi(c + "USDT"), c); for (const c of ["BNB", "SHIB", "1000SHIB", "ARB", "TRB", "CKB", "DGB", "BB", "YB", "BTC"]) assert.ok(!hisseMi(c), c); });
test("ayıkla: karne ve etiket sayıları geri alınır", () => { const D = bos(0), k = (coin, net) => ({ coin, tf: "1h", kurulum: "DIP", net, R: net * 10, et: ["rs"], etyok: ["hirs"], g: net }); D.kapali = [k("NVDAB", -0.02), k("BTC", 0.03)]; D.karne["1h|DIP"] = { n: 2, kaz: 1, net: 0.01, R: 0.1 }; D.etiket["rs|1"] = { n: 2, kaz: 1, net: 0.01, R: 0.1 }; D.acik = [{ coin: "SOXLB" }, { coin: "ETH" }]; D.son = { "NVDAB|1h": 1, "BTC|1h": 1 };
  assert.equal(ayikla(D, hisseMi), 2); assert.equal(D.karne["1h|DIP"].n, 1); assert.ok(Math.abs(D.karne["1h|DIP"].net - 0.03) < 1e-12 && Math.abs(D.etiket["rs|1"].R - 0.3) < 1e-12); assert.deepEqual(Object.keys(D.son), ["BTC|1h"]); assert.equal(ayikla(D, hisseMi), 0); });
let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
const seri = n => { let p = 100; return Array.from({ length: n }, (_, i) => { const o = p, c = o * (1 + (r() - 0.5) * 0.05); p = c; return { t: i * 144e5, o, c, h: Math.max(o, c) * 1.005, l: Math.min(o, c) * 0.995, q: 1e6 * (0.5 + 2 * r()), kapali: true }; }); };
test("vadeli mumla yürütme: aynı fiyatta spotla aynı, farklı fiyatta giriş vadeliden", () => {
  const m = seri(900), kos = k => { const D = bosV(0); D.baz = { X: 0 }; fon(D); for (let i = 300; i <= 900; i++) { const s = m.slice(0, i), v = k && s.map(x => ({ ...x, o: x.o * k, h: x.h * k, l: x.l * k, c: x.c * k })); isleV(D, "X", "4h", s, null, v); } return D; }, fon = D => { D.fund.X = 0; };
  const a = kos(0), b = kos(1), c = kos(1.01); assert.ok(a.kapali.length > 5); assert.deepEqual(b, a); assert.equal(c.kapali.at(-1).id, a.kapali.at(-1).id); assert.ok(Math.abs(c.kapali.at(-1).giris / a.kapali.at(-1).giris - 1.01) < 1e-9);
  assert.equal(vadeliFiyat({ baz: { X: 0.01 } }, "X", 100), 101); assert.equal(vadeliGerek(bosV(0), "X", "4h", m), false);
});
test("kıyas: çekirdek sonradan eklenince kendi başlangıcından ölçülür", () => { let K = kiyasEkle([], 0, 1, 1, 1); K = kiyasEkle(K, G, 1, 1, 1, 100); K = kiyasEkle(K, 2 * G, 1, 1, 1, 110); assert.ok(Math.abs(haftaOzet({ kiyas: K }, 2 * G).cekirdek - 0.1) < 1e-9); });
