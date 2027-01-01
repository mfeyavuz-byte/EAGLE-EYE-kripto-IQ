import test from "node:test";
import assert from "node:assert/strict";
import { stopKalite, depegDenetle, anomaliDenetle, rsZirve52, btcBetaButce, yaklasmaUyari, otopsiOzet, hesapKomut, gunlukEkle, gunlukKarne, volHedefCarpan, kaymaKaydet, kaymaKarne, kasaMutabakat, caprazKalpAtisi, kiyasKomut, kararButonlari } from "../docs/core/ek.mjs";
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

test("yaklasmaUyari, otopsiOzet, hesapKomut, gunluk, kiyas, kayma, mutabakat, kalpAtisi", () => {
  assert.equal(yaklasmaUyari([{ coin: "BTC", tip: "stop", seviye: 90000 }], () => 90500).length, 1);
  assert.match(otopsiOzet([{ net: -0.04, oto: ["stopavi", "haftasonu"] }, { net: -0.02, oto: ["stopavi"] }]), /Stop avı.*%100/);
  assert.match(hesapKomut("BTC 100000 95000 1", 10000), /0\.02 BTC/);
  assert.match(hesapKomut("BTC 90000 95000", 10000), /stop < giriş/);

  const P = { cekirdek: { E: 10500 }, spot: { E: 10200 }, arsN: 240, depeg: [] };
  assert.match(gunlukEkle(P, "BTC +5.0 plan", "2027-01-01"), /Kaydedildi/);
  assert.match(gunlukKarne(P), /#plan: 1 işlem/);
  assert.equal(kaymaKaydet(P, { coin: "SOL", sinyalPx: 100, dolumPx: 100.3, tarih: "2027-01-01" }).bps, 30);
  assert.match(kaymaKarne(P), /\+30\.0 bps/);

  const eqH = Array.from({ length: 25 }, (_, i) => [i, 10000 * (i % 2 ? 1.05 : 0.95)]);
  assert.ok(volHedefCarpan(eqH, 0.25, 20).carpan < 1);
  const D = { acik: [], kapali: [{ net: -0.03, oto: ["stopavi"] }], karne: {}, kasa: { nakit: 10000, poz: [], egri: [[1, 10000]] } };
  assert.equal(kasaMutabakat(D, () => 100).ok, true);
  assert.equal(kasaMutabakat({ kasa: { nakit: -50, poz: [], egri: [[1, 10000]] } }, () => 100).ok, false);
  const now = Date.now();
  assert.equal(caprazKalpAtisi([{ ad: "bistIQ", ts: now - 80 * 36e5 }], now, 72).length, 1);
  assert.equal(kararButonlari().inline_keyboard[0].length, 3);

  const mA = Array.from({ length: 35 }, (_, i) => ({ c: 100 + i + Math.sin(i) }));
  const mB = Array.from({ length: 35 }, (_, i) => ({ c: 50 + i * 0.5 + Math.sin(i) * 0.5 }));
  assert.match(kiyasKomut("SOL", "AVAX", mA, mB, { SOL: 0.03 }), /SOL vs AVAX.*korelasyon/s);

  const x = { F: new Map([["BTC", 95000]]), D, P, rej: { durum: "RİSK AÇIK", not: "" }, fng: 55, kasa: 10000, KASA_BAS: 10000, ad: k => k, alarmlar: [], d24: { BTC: 0.02 }, fund: { BTC: 0.0001 }, mum: c => c === "SOL" ? mA : mB };
  assert.match(cevap("/hesap BTC 100000 95000", x), /Pozisyon Hesabı/);
  assert.match(cevap("/otopsi", x), /Kayıp Otopsisi/);
  assert.match(cevap("/brifing", x), /Sabah Brifingi/);
  assert.match(cevap("/karar", x), /Karar Özeti/);
  assert.match(cevap("/gunluk", x), /İşlem Günlüğü/);
  assert.match(cevap("/kiyas SOL AVAX", x), /SOL vs AVAX/);
  assert.match(cevap("/kayma", x), /\+30\.0 bps/);
  assert.match(cevap("/mutabakat", x), /mutabakatı tamam/);
});

test("evrenTemiz: ≥ 20 Mn$ hacim ve ≥ 365 gün geçmiş süzgeci (BTC/ETH korunur)", async () => {
  const { evrenTemiz } = await import("../docs/core/veri.mjs");
  const now = Date.parse("2027-01-01T00:00:00Z");
  const L = [
    { coin: "BTC", hacim: 1e6 },
    { coin: "SOL", hacim: 5e7 },
    { coin: "YENI", hacim: 5e7 },
    { coin: "INCE", hacim: 1.2e7 }
  ];
  const out = evrenTemiz(L, { ilk: { SOL: now - 400 * 864e5, YENI: now - 90 * 864e5 }, simdi: now });
  assert.deepEqual(out.map(x => x.coin), ["BTC", "SOL"]);
});

test("OI × Funding × Fiyat matrisi: kaldirac, temizlik ve kisayigilma etiketleri", async () => {
  const { etiketle } = await import("../docs/core/etiket.mjs");
  const { hesapla } = await import("../docs/core/motor.mjs");
  const G = hesapla(Array.from({ length: 60 }, (_, i) => ({ t: i * 864e5, o: 100, h: 102, l: 98, c: 100, v: 1000, q: 1e5, kapali: true })));
  const dusen = Array.from({ length: 12 }, (_, i) => ({ o: 100, h: 101, l: 95, c: 100 - i * 1.2, q: 1e5, kapali: true }));
  const e = etiketle(G, 55, { coin: "SOL", tf: "4h", t: 55 * 864e5, giris: 90, stop: 85, atr: 2 }, { gun: dusen, oi7: 0.18, funding: -0.0004 });
  assert.ok(e.includes("kisayigilma"));
});

test("kasaRiskOzet ve yarinKilitUyari", async () => {
  const { kasaRiskOzet, yarinKilitUyari } = await import("../docs/core/ek.mjs");
  const D = {
    kasa: {
      nakit: 5000,
      hafta: { bas: 10000 },
      poz: [
        { coin: "BTC", tutar: 3000, giris: 100, stop: 90 },
        { coin: "ETH", tutar: 2000, giris: 100, stop: 95 }
      ]
    }
  };
  const r = kasaRiskOzet(D, () => 100, (a, b) => (a === "ETH" && b === "BTC" ? 0.85 : 0));
  assert.equal(r.riskPct, 4);
  assert.equal(r.btcPct, 50);
  assert.equal(r.frenKalan, 8);
  assert.match(r.metin, /Risk: açık stop %4\.0\/6.*BTC-küme %50.*frene 8 puan/);

  const now = Date.parse("2027-01-26T10:00:00Z");
  const y = yarinKilitUyari({ ARB: [{ t: now + 12 * 36e5, p: 0.025 }], t: now }, now);
  assert.match(y, /ARB %2\.5/);
  assert.match(y, /Yarın FOMC faiz kararı \(27\.01\)/);
  assert.equal(yarinKilitUyari({}, Date.parse("2027-01-10T10:00:00Z")), null);
});
