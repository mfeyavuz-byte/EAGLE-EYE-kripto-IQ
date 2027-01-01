import test from "node:test";
import assert from "node:assert/strict";
import { stopKalite, depegDenetle, anomaliDenetle, rsZirve52, btcBetaButce, yaklasmaUyari, otopsiOzet, hesapKomut, gunlukEkle, gunlukKarne } from "../docs/core/ek.mjs";
import { cevap } from "../bot/komut.mjs";

test("stopKalite, depegDenetle, anomaliDenetle, rsZirve52, btcBetaButce", () => {
  const G = 864e5;
  const mum = Array.from({ length: 30 }, (_, i) => ({ t: (100 + i) * G, o: 100, h: i === 2 ? 106 : 103, l: i === 1 ? 94 : 98, c: 101, q: i === 29 ? 10 : 1000, kapali: true }));
  const kap = Array.from({ length: 5 }, (_, i) => ({ coin: "BTC", tf: "1d", t: (100 + i) * G, t1: (102 + i) * G, giris: 100, stop: 95, neden: "stop" }));
  const sk = stopKalite(kap, () => mum);
  assert.equal(sk.n, 5); assert.ok(sk.mae < 0 && sk.mfe > 0);

  const dp = depegDenetle({ USDCUSDT: 0.992, FDUSDUSDT: 1.001 });
  assert.equal(dp.length, 1); assert.equal(dp[0].parite, "USDCUSDT");

  const anMum = Array.from({ length: 22 }, (_, i) => ({ o: 100, h: 101, l: i === 21 ? 90 : 99, c: 100, q: i === 21 ? 50 : 1000, kapali: true }));
  const an = anomaliDenetle("ALT", anMum);
  assert.equal(an.fitil, true); assert.equal(an.hacimCokus, true);

  const btc = Array.from({ length: 70 }, (_, i) => ({ h: 101 - i * 0.3, c: 100 - i * 0.3 }));
  const alt = Array.from({ length: 70 }, (_, i) => ({ h: i === 10 ? 122 : 100 + i * 0.1, c: i === 10 ? 120 : 100 + i * 0.1 }));
  assert.equal(rsZirve52(alt, btc).kirilim, true);

  const bt = btcBetaButce([{ coin: "ETH", tutar: 8000 }, { coin: "SOL", tutar: 8000 }], 10000, () => alt.map(x => ({ c: x.c })), btc.map(x => ({ c: x.c })));
  assert.ok(bt && typeof bt.beta === "number");
});

test("yaklasmaUyari, otopsiOzet, hesapKomut, gunluk ve yeni Telegram komutları", () => {
  assert.equal(yaklasmaUyari([{ coin: "BTC", tip: "stop", seviye: 90000 }], () => 90500).length, 1);
  assert.match(otopsiOzet([{ net: -0.04, oto: ["stopavi", "haftasonu"] }, { net: -0.02, oto: ["stopavi"] }]), /Stop avı.*%100/);
  assert.match(hesapKomut("BTC 100000 95000 1", 10000), /0\.02 BTC/);
  assert.match(hesapKomut("BTC 90000 95000", 10000), /stop < giriş/);

  const P = { cekirdek: { E: 10500 }, spot: { E: 10200 }, arsN: 240, depeg: [] };
  assert.match(gunlukEkle(P, "BTC +5.0 plan", "2027-01-01"), /Kaydedildi/);
  assert.match(gunlukKarne(P), /#plan: 1 işlem/);

  const x = { F: new Map([["BTC", 95000]]), D: { acik: [], kapali: [{ net: -0.03, oto: ["stopavi"] }], karne: {}, kasa: { nakit: 10000, poz: [] } }, P, rej: { durum: "RİSK AÇIK", not: "" }, fng: 55, kasa: 10000, KASA_BAS: 10000, ad: k => k, alarmlar: [], d24: { BTC: 0.02 }, fund: { BTC: 0.0001 } };
  assert.match(cevap("/hesap BTC 100000 95000", x), /Pozisyon Hesabı/);
  assert.match(cevap("/otopsi", x), /Kayıp Otopsisi/);
  assert.match(cevap("/brifing", x), /Sabah Brifingi/);
  assert.match(cevap("/karar", x), /Karar Özeti/);
  assert.match(cevap("/gunluk", x), /İşlem Günlüğü/);
});
