import test from "node:test";
import assert from "node:assert/strict";
import { sma, ema, rsi, atr, bollinger, supertrend, adx, oncekiTepe } from "../docs/core/gosterge.mjs";
import { hesapla, uyanlar, yurut, plan, tara, rejim, CIKIS, KURULUMLAR } from "../docs/core/motor.mjs";
import { Akis, evrenMi, mumIsle, mumYap } from "../docs/core/veri.mjs";

const yakin = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
// tekrarlanabilir rastgele seri
function seri(n, p0 = 100, tohum = 7) {
  let x = tohum, p = p0; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, out = [];
  for (let i = 0; i < n; i++) { const o = p, c = o * (1 + (r() - 0.49) * 0.04), h = Math.max(o, c) * (1 + r() * 0.01), l = Math.min(o, c) * (1 - r() * 0.01); out.push({ t: i * 9e5, o, h, l, c, v: 1, q: 1e6 * (0.5 + r() * 2), kapali: true }); p = c; }
  return out;
}

test("SMA / EMA elle hesapla aynı", () => {
  assert.deepEqual(sma([1, 2, 3, 4], 2), [null, 1.5, 2.5, 3.5]);
  assert.deepEqual(ema([1, 2, 3, 6], 3), [null, null, 2, 4]);
});
test("RSI: Wilder'ın yayımlanmış örneği (14) → 70,5 / 66,2 / 66,5", () => {
  const c = [44.3389, 44.0902, 44.1497, 43.6124, 44.3278, 44.8264, 45.0955, 45.4245, 45.8433, 46.0826, 45.8931, 46.0328, 45.614, 46.282, 46.282, 46.0028, 46.0328];
  const r = rsi(c); assert.equal(r[13], null); yakin(r[14], 70.53, 2e-3); yakin(r[15], 66.32, 3e-3); yakin(r[16], 66.55, 3e-3);
});
test("düşük fiyat: ölçek değişince göstergeler aynı oranda (yuvarlama yok)", () => {
  const a = seri(400), k = 1e-7, b = a.map(m => ({ ...m, o: m.o * k, h: m.h * k, l: m.l * k, c: m.c * k })), A = hesapla(a), B = hesapla(b);
  for (const i of [250, 399]) { yakin(B.rsi[i], A.rsi[i], 1e-6); yakin(B.atr[i] / k, A.atr[i], 1e-6); yakin(B.st.st[i] / k, A.st.st[i], 1e-6); yakin(B.adx[i], A.adx[i], 1e-6); }
  for (let i = 210; i < 400; i++) assert.deepEqual(uyanlar(A, i), uyanlar(B, i));
});
test("ileriye bakma yok: geleceği kesince geçmiş sinyal değişmez", () => {
  const a = seri(900, 100, 11), G = hesapla(a); let n = 0;
  for (let i = 215; i < 900; i += 7) { const K = hesapla(a.slice(0, i + 1)); assert.deepEqual(uyanlar(K, i), uyanlar(G, i)); n += uyanlar(G, i).length; }
  assert.ok(n > 0);
});
test("önceki tepe bu mumu saymaz", () => assert.deepEqual(oncekiTepe([1, 5, 2, 3, 9, 1], 2), [null, null, 5, 5, 3, 9]));
test("Supertrend yönü, ADX ve Bollinger aralıkları", () => {
  const a = seri(500), h = a.map(m => m.h), l = a.map(m => m.l), c = a.map(m => m.c), S = supertrend(h, l, c), X = adx(h, l, c), B = bollinger(c);
  for (let i = 60; i < 500; i++) { assert.ok(S.yon[i] === 1 ? S.st[i] <= c[i] : S.st[i] >= c[i]); assert.ok(X.adx[i] >= 0 && X.adx[i] <= 100); assert.ok(B.l[i] <= B.m[i] && B.m[i] <= B.u[i]); }
  assert.ok(atr(h, l, c)[100] > 0);
});

const G = x => ({ o: x.map(m => m[0]), h: x.map(m => m[1]), l: x.map(m => m[2]), c: x.map(m => m[3]) });
test("işlem: hedef, stop, aynı mumda ikisi → stop, boşlukta açılış fiyatı, açık işlem → null", () => {
  assert.equal(yurut(G([[100, 101, 99, 100], [100, 104, 99, 103]]), 0, 1, "HEDEF").cikis, 103);
  assert.equal(yurut(G([[100, 101, 99, 100], [100, 100, 97, 98]]), 0, 1, "HEDEF").cikis, 98);
  assert.equal(yurut(G([[100, 110, 90, 100]]), 0, 1, "HEDEF").neden, "stop");
  assert.equal(yurut(G([[100, 101, 99, 100], [95, 96, 94, 95]]), 0, 1, "HEDEF").cikis, 95);
  assert.equal(yurut(G([[100, 101, 99, 100]]), 0, 1, "HEDEF"), null);
});
test("izleyen stop yalnız yukarı gider; süre dolunca kapanış", () => {
  const r = yurut(G([[100, 106, 99, 105], [105, 111, 104, 110], [110, 110, 106, 107]]), 0, 1, "IZ"); assert.equal(r.cikis, 107); assert.equal(r.neden, "iz");
  assert.equal(yurut(G(Array(30).fill([100, 100.5, 99.5, 100])), 0, 1, "HEDEF").j, CIKIS.HEDEF_MUM - 1);
});
test("plan: stop altta, hedef üstte", () => { const p = plan(100, 2); assert.equal(p.stop, 96); assert.equal(p.hedef, 106); assert.equal(p.r, 1.5); });
test("canlı tarama: kapanmamış mum kesin sayılmaz", () => {
  const a = seri(900, 100, 11), g = hesapla(a); let i = 300; while (!uyanlar(g, i).length) i++;
  const k = tara("X", "15m", a.slice(0, i + 1)); assert.ok(k.length && k.every(x => x.kesin && KURULUMLAR[x.kurulum]));
  const b = a.slice(0, i + 1).map(m => ({ ...m })); b.at(-1).kapali = false; const o = tara("X", "15m", b).filter(x => x.t === b.at(-1).t); assert.ok(o.length && o.every(x => !x.kesin));
});
test("rejim", () => {
  assert.equal(rejim(Array.from({ length: 300 }, (_, i) => 100 + i)).durum, "RİSK AÇIK");
  assert.equal(rejim(Array.from({ length: 300 }, (_, i) => 500 - i)).durum, "RİSK KAPALI");
  assert.equal(rejim([1, 2]).durum, "BİLİNMİYOR");
});
test("evren: stabil / kaldıraçlı dışarıda, JUP ve SYRUP içeride", () => {
  for (const s of ["BTCUSDT", "JUPUSDT", "SYRUPUSDT", "1000SATSUSDT", "SUPERUSDT"]) assert.ok(evrenMi(s), s);
  for (const s of ["USDCUSDT", "BTCUPUSDT", "ETHDOWNUSDT", "EURUSDT", "PAXGUSDT", "ETHBTC"]) assert.ok(!evrenMi(s), s);
});
test("mum işleme: güncelle, ekle, eskiyi yok say, boşluğu bildir", () => {
  const m = (t, c, kapali = false) => ({ t, c, kapali }), d = [m(0, 1)];
  assert.equal(mumIsle(d, m(0, 2), "15m"), "guncel"); assert.equal(d[0].c, 2);
  mumIsle(d, m(0, 2, true), "15m"); assert.equal(mumIsle(d, m(9e5, 3), "15m"), "yeni"); assert.equal(mumIsle([m(0, 1)], m(9e5, 3), "15m"), "bosluk");
  assert.equal(mumIsle(d, m(0, 9), "15m"), "eski"); assert.equal(mumIsle(d, m(4 * 9e5, 4), "15m"), "bosluk"); assert.equal(d.length, 3);
  assert.equal(mumYap([0, "1", "2", "0.5", "1.5", "10", 5, "15"], 6).kapali, true);
});
test("akış: kopma sonrası ve eksik mumda seri REST'ten yenilenir VE bildirilir", async () => {
  const eski = globalThis.fetch, ham = t => [t, "1", "2", "0.5", "1.5", "10", t + 9e5 - 1, "15"]; let cagri = 0;
  globalThis.fetch = async () => { cagri++; return { ok: true, json: async () => [ham(0), ham(9e5), ham(18e5), ham(27e5)] }; };
  try {
    const gelen = [], A = new Akis({ semboller: ["XUSDT"], tfler: ["15m"], olay: { mum: (s, tf, d) => gelen.push([s, tf, d.length]) } });
    await A.doldur(); assert.deepEqual(gelen, [["XUSDT", "15m", 4]]);
    A.isle({ stream: "x", data: { s: "XUSDT", k: { t: 72e5, i: "15m", o: "1", h: "1", l: "1", c: "1", v: "1", q: "1", x: false } } });
    await new Promise(r => setTimeout(r, 10)); assert.equal(cagri, 2); assert.equal(gelen.length, 2);
  } finally { globalThis.fetch = eski; }
});
