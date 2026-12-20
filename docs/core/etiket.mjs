// Etiketler (sıfır toplam + trade motoru eğitimi kuralları) — sinyali SİLMEZ, yanına not düşer; karne etiketli ↔ etiketsiz farkını ölçer.
// ctx: { gun: coin günlük seri, btc: BTC günlük seri, rs, fng, funding (8 saatlik oran), spread, sonStop: {t, giris} }
import { sma } from "./gosterge.mjs";
import { rejim, utBot, fincan } from "./motor.mjs";
import { ema } from "./gosterge.mjs";

export const ETIKET = {   // yon: -1 uyarı, +1 teyit
  spread: ["Spread geniş", -1, "Alış-satış farkı > %0,3: maliyet yüksek"], uzama: ["Uzamış", -1, "50 ortalamasının 7 ATR üstünde"], sertdus: ["Sert düşüş", -1, "Son 3 günde ≥ %8 düşüş mumu"],
  stopavi: ["Stop avı bölgesi", -1, "Stop, önceki gün dibine ya da yuvarlak sayıya çok yakın: 1 ATR öteye koy"], yenigiris: ["Yeniden giriş", -1, "5 gün içinde stop oldu, şimdi daha yüksekten"],
  dagitim: ["BTC dağıtım", -1, "25 günde ≥ 5 dağıtım günü"], funding: ["Kalabalık uzun", -1, "Funding ≥ %0,05: vadelide alıcı yığılması"], hirs: ["Aşırı hırs", -1, "Korku-açgözlülük ≥ 80"],
  riskkapali: ["Risk kapalı", -1, "BTC 200 gün ortalamasının altında"], saat: ["Oynak saat", -1, "UTC 00 ya da ABD açılışı çevresi"],
  olay: ["Büyük olay", -1, "2 gün içinde kilit açılımı / listeleme / hack haberi"], haberkov: ["Haber kovalama", -1, "Coin haberinden ≤ 30 dk sonra"], dolar: ["Dolar güçleniyor", -1, "DXY 20 gün ortalaması üstünde ve yükseliyor"],
  oizirve: ["Açık pozisyon zirvede", -1, "Vadeli açık pozisyon 30 günün tepesinde"],
  saticibaskin: ["Satıcı baskın", -1, "Sinyal mumunda agresif alıcı payı ≤ %45 (CVD)"], cvduyumsuz: ["CVD uyumsuzluğu", -1, "Fiyat 20 mumun tepesinde, kümülatif alıcı-satıcı farkı değil"],
  alicibaskin: ["Alıcı baskın", 1, "Sinyal mumunda agresif alıcı payı ≥ %55 (CVD)"],
  rs80: ["Güçlü coin", 1, "Göreli güç ≥ 80"], korku: ["Aşırı korku", 1, "Korku-açgözlülük ≤ 20"], takip: ["BTC takip günü", 1, "Dipten 4.+ günde hacimli ≥ %1,25 artış"],
  swing: ["Swing profili", 1, "Piyasa değeri ≥ 300 Mn$, günlük ADR > %3, hacim ≥ 10 Mn$, EMA 21 ve 50 üstü"], utbot: ["UT Bot teyidi", 1, "Heikin-Ashi + UT Bot + EMA 8 > 21"], fincan: ["Fincan-kulp", 1, "Günlük grafikte fincan-kulp"],
};

// Dağıtım günü (IBD): 25 günde ≥ %0,5 hacimli düşüş; o günün kapanışından %5 yukarı çıkılınca silinir. Takip günü: dipten 4.+ gün, son dağıtımdan sonra hacimli ≥ %1,25.
export function dagitim(btc) {
  const i = btc.length - 1; if (i < 26) return { dist: 0, ftd: false }; let dist = 0, son = -1, mx = -Infinity;
  for (let j = i; j > i - 25; j--) { const ch = btc[j].c / btc[j - 1].c - 1; if (ch <= -0.005 && btc[j].q > btc[j - 1].q && !(mx >= btc[j].c * 1.05)) { dist++; if (son < 0) son = j; } mx = Math.max(mx, btc[j].c); }
  let lo = i - 24; for (let j = lo; j <= i; j++) if (btc[j].c < btc[lo].c) lo = j;
  let ftd = false; for (let j = lo + 4; j <= i; j++) if (btc[j].c / btc[j - 1].c - 1 >= 0.0125 && btc[j].q > btc[j - 1].q && j > son) ftd = true;
  return { dist, ftd };
}
export const dagitimGunu = btc => dagitim(btc).dist;
const OLAY = /unlock|listing|lists |to list|delist|airdrop|hack|exploit|launch/i;
export const yuvarlakMi = (p, tol) => { const b = 10 ** Math.floor(Math.log10(p)), a = b / 2; return Math.abs(p - Math.round(p / a) * a) <= tol; };

export function etiketle(G, i, s, ctx = {}) {
  const E = [], gk = (ctx.gun || []).filter(m => m.kapali), bk = (ctx.btc || []).filter(m => m.kapali), m50 = sma(G.c.slice(Math.max(0, i - 49), i + 1), 50).at(-1), u = new Date(s.t).getUTCHours();
  if (ctx.spread > 0.003) E.push("spread");
  if (G.aq?.[i] >= 0 && G.q[i] > 0 && i >= 40) { const p = G.aq[i] / G.q[i]; if (p >= 0.55) E.push("alicibaskin"); else if (p <= 0.45) E.push("saticibaskin");
    let cv = 0; const CV = []; for (let j = i - 39; j <= i; j++) { if (!(G.aq[j] >= 0)) { CV.length = 0; break; } cv += 2 * G.aq[j] - G.q[j]; CV.push(cv); }
    if (CV.length === 40 && G.c[i] >= Math.max(...G.c.slice(i - 19, i + 1)) && CV[39] < Math.max(...CV.slice(20, 39))) E.push("cvduyumsuz"); }
  if (m50 != null && G.c[i] > m50 + 7 * s.atr) E.push("uzama");
  if (gk.slice(-3).some(m => m.c / m.o - 1 <= -0.08)) E.push("sertdus");
  if ((gk.length && Math.abs(s.stop - gk.at(-1).l) <= 0.25 * s.atr) || (s.stop > 0 && yuvarlakMi(s.stop, 0.1 * s.atr))) E.push("stopavi");
  if (ctx.sonStop && s.t - ctx.sonStop.t <= 5 * 864e5 && s.giris > ctx.sonStop.giris) E.push("yenigiris");
  const dg = dagitim(bk); if (dg.dist >= 5 && !dg.ftd) E.push("dagitim"); if (dg.ftd) E.push("takip");
  const hb = (ctx.haber || []).filter(h => (h.c || []).includes(s.coin)), t0 = s.t0 ?? s.t;
  if (hb.some(h => t0 - h.t <= 2 * 864e5 && t0 - h.t >= -36e5 && OLAY.test(h.b))) E.push("olay"); if (hb.some(h => t0 - h.t >= 0 && t0 - h.t <= 18e5)) E.push("haberkov");
  if (ctx.dxy) E.push("dolar"); if (ctx.oiZirve) E.push("oizirve");
  if (ctx.funding >= 0.0005) E.push("funding");
  if (ctx.fng >= 80) E.push("hirs"); if (ctx.fng != null && ctx.fng <= 20) E.push("korku");
  if (bk.length >= 200 && rejim(bk.map(m => m.c)).durum === "RİSK KAPALI") E.push("riskkapali");
  if (s.tf !== "1d" && (u === 0 || u === 13 || u === 14)) E.push("saat");
  if (ctx.rs >= 80) E.push("rs80");
  if (gk.length > 50 && ctx.mcap >= 3e8 && gk.at(-1).q >= 1e7) { const n = gk.length - 1, ge = ema(gk.map(m => m.c), 21), g5 = ema(gk.map(m => m.c), 50); let adr = 0; for (let j = n - 19; j <= n; j++) adr += gk[j].h / gk[j].l - 1; if (adr / 20 > 0.03 && gk[n].c > ge[n] && gk[n].c > g5[n]) E.push("swing"); }
  if (utBot(G, i)) E.push("utbot"); if (gk.length > 120 && fincan(gk.map(m => m.c), gk.length - 1)) E.push("fincan");
  return E;
}
