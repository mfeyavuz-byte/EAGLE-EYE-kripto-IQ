import test from "node:test"; import assert from "node:assert/strict";
import { derinlik, likTopla, kiyasHesap, csvMetni } from "../docs/ekran/hesap.mjs";
test("emir defteri derinliği ve duvar", () => {
  const D = derinlik([["99.5", "10"], ["98.5", "100"], ["97", "1"]], [["100.5", "10"], ["101.5", "5"], ["103", "1"]]);
  assert.equal(D.m, 100); assert.equal(D.b1, 995); assert.equal(D.a1, 1005); assert.equal(D.b2, 995 + 9850); assert.equal(D.duvar[2], "alış"); assert.ok(D.den > 0); assert.equal(D.ulas, true);
});
test("likidasyon toplamı", () => { assert.deepEqual(likTopla([{ c: "BTC", u: true, v: 5 }, { c: "BTC", u: false, v: 2 }, { c: "ETH", u: true, v: 1 }]), { BTC: { uzun: 5, kisa: 2 }, ETH: { uzun: 1, kisa: 0 } }); });
test("coin kıyası: getiri, düşüş, korelasyon", () => {
  const s = (k) => Array.from({ length: 40 }, (_, i) => ({ t: i * 864e5, c: 100 * (1 + k * Math.sin(i / 3)) + i }));
  const [b, e] = kiyasHesap([["BTC", s(0.1)], ["ETH", s(0.2)]], 30);
  assert.equal(b.kor, 1); assert.ok(e.kor > 0.9); assert.ok(e.dd < 0 && e.dd > -1); assert.equal(e.p[0], 0); assert.equal(e.t.length, 30);
});
test("CSV Excel biçimi", () => { assert.equal(csvMetni(["A", "B"], [["x\"y", 1.5], [null, 2]]), "\ufeffA;B\r\n\"x\"\"y\";1,5\r\n;2".replace(/^\ufeffA;B/, '\ufeff"A";"B"')); });
test("Coinbase yedeği: 1 saatlikten 4 saatlik mum birleştirme", async () => {
  const { birlestir } = await import("../docs/core/veri.mjs"), H = 36e5, m = Array.from({ length: 6 }, (_, k) => ({ t: 8 * H + k * H, o: 10 + k, h: 20 + k, l: 5 - k, c: 11 + k, v: 1, q: 2, kapali: k < 5 }));
  const B = birlestir(m, 4, 4 * H); assert.equal(B.length, 2); assert.deepEqual([B[0].t, B[0].o, B[0].h, B[0].l, B[0].c, B[0].v, B[0].kapali], [8 * H, 10, 23, 2, 14, 4, true]); assert.equal(B[1].kapali, false);
});
