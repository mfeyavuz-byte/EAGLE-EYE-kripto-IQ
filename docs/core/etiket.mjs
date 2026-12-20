// Etiketler (sıfır toplam + trade motoru eğitimi kuralları) — sinyali SİLMEZ, yanına not düşer; karne etiketli ↔ etiketsiz farkını ölçer.
// ctx: { gun: coin günlük seri, btc: BTC günlük seri, rs, fng, funding (8 saatlik oran), spread, sonStop: {t, giris} }
import { sma } from "./gosterge.mjs";
import { rejim } from "./motor.mjs";

export const ETIKET = {   // yon: -1 uyarı, +1 teyit
  spread: ["Spread geniş", -1, "Alış-satış farkı > %0,3: maliyet yüksek"], uzama: ["Uzamış", -1, "50 ortalamasının 7 ATR üstünde"], sertdus: ["Sert düşüş", -1, "Son 3 günde ≥ %8 düşüş mumu"],
  stopavi: ["Stop avı bölgesi", -1, "Stop, önceki gün dibine ya da yuvarlak sayıya çok yakın: 1 ATR öteye koy"], yenigiris: ["Yeniden giriş", -1, "5 gün içinde stop oldu, şimdi daha yüksekten"],
  dagitim: ["BTC dağıtım", -1, "25 günde ≥ 5 dağıtım günü"], funding: ["Kalabalık uzun", -1, "Funding ≥ %0,05: vadelide alıcı yığılması"], hirs: ["Aşırı hırs", -1, "Korku-açgözlülük ≥ 80"],
  riskkapali: ["Risk kapalı", -1, "BTC 200 gün ortalamasının altında"], saat: ["Oynak saat", -1, "UTC 00 ya da ABD açılışı çevresi"],
  rs80: ["Güçlü coin", 1, "Göreli güç ≥ 80"], korku: ["Aşırı korku", 1, "Korku-açgözlülük ≤ 20"],
};

export function dagitimGunu(btc) { const n = btc.length; let k = 0; for (let i = Math.max(1, n - 25); i < n; i++) if (btc[i].c / btc[i - 1].c - 1 <= -0.005 && btc[i].q > btc[i - 1].q) k++; return k; }
export const yuvarlakMi = (p, tol) => { const b = 10 ** Math.floor(Math.log10(p)), a = b / 2; return Math.abs(p - Math.round(p / a) * a) <= tol; };

export function etiketle(G, i, s, ctx = {}) {
  const E = [], gk = (ctx.gun || []).filter(m => m.kapali), bk = (ctx.btc || []).filter(m => m.kapali), m50 = sma(G.c.slice(Math.max(0, i - 49), i + 1), 50).at(-1), u = new Date(s.t).getUTCHours();
  if (ctx.spread > 0.003) E.push("spread");
  if (m50 != null && G.c[i] > m50 + 7 * s.atr) E.push("uzama");
  if (gk.slice(-3).some(m => m.c / m.o - 1 <= -0.08)) E.push("sertdus");
  if ((gk.length && Math.abs(s.stop - gk.at(-1).l) <= 0.25 * s.atr) || (s.stop > 0 && yuvarlakMi(s.stop, 0.1 * s.atr))) E.push("stopavi");
  if (ctx.sonStop && s.t - ctx.sonStop.t <= 5 * 864e5 && s.giris > ctx.sonStop.giris) E.push("yenigiris");
  if (bk.length > 26 && dagitimGunu(bk) >= 5) E.push("dagitim");
  if (ctx.funding >= 0.0005) E.push("funding");
  if (ctx.fng >= 80) E.push("hirs"); if (ctx.fng != null && ctx.fng <= 20) E.push("korku");
  if (bk.length >= 200 && rejim(bk.map(m => m.c)).durum === "RİSK KAPALI") E.push("riskkapali");
  if (s.tf !== "1d" && (u === 0 || u === 13 || u === 14)) E.push("saat");
  if (ctx.rs >= 80) E.push("rs80");
  return E;
}
