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
  rsiuyumsuz: ["RSI uyumsuzluğu", -1, "Fiyat önceki tepenin üstünde, RSI altında (30 mum)"], macduyumsuz: ["MACD uyumsuzluğu", -1, "Fiyat önceki tepenin üstünde, MACD altında (30 mum)"], hmmayi: ["HMM: ayı", -1, "BTC getirilerinde 3 durumlu HMM ayı durumunda"],
  zirve52: ["52 hafta zirvesi", 1, "Günlük kapanış 1 yılın tepesine %3 yakın"], rsiboga: ["RSI pozitif uyumsuzluk", 1, "Fiyat önceki dibin altında, RSI üstünde (30 mum)"],
  incedefter: ["İnce emir defteri", -1, "±%2 içindeki alış + satış derinliği < 150 bin $ (stop avı riski)"], kaldirac: ["Kaldıraçlı kalabalık", -1, "7 günde fiyat ↑, açık pozisyon ↑ %10+, funding ≥ %0,03"], kilit: ["Kilit açılımı yakın", -1, "7 gün içinde dolaşımdaki arzın ≥ %1'i kadar token kilitten çıkıyor (DefiLlama)"], yeni: ["Yeni listeleme", -1, "Binance'te 60 günden kısa geçmiş"], haftasonu: ["Hafta sonu", -1, "Sinyal mumu cumartesi/pazar (UTC)"],
  temizlik: ["Kaldıraç temizliği", 1, "7 günde fiyat ↓ ve açık pozisyon ↓ %10+"], kisayigilma: ["Kısa yığılma (sıkışma adayı)", 1, "7 günde fiyat ↓, açık pozisyon ↑ %10+, funding ≤ −%0,02"], likdalga: ["Uzun tasfiye dalgası", 1, "Son 1 saatte ≥ 250 bin $ uzun pozisyon tasfiyesi"], stabilartis: ["Stabil koin girişi", 1, "USDT + USDC arzı 30 günde ≥ %2 arttı"],
  mtfters: ["Üst zaman dilimi ters", -1, "Günlük kapanış EMA 50 ve 20 haftalık ortalamanın altında"], mtfuyum: ["Zaman dilimleri uyumlu", 1, "Sinyal TF'si EMA 50 üstünde + günlük EMA 50 ve 20 haftalık ortalama üstünde"],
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
// Uyumsuzluk: [i-30, i-4] aralığındaki son 3 mumluk tepe/dibe göre (sinyal mumu ya da son 3 mumun en uç noktası)
export function uyumsuz(G, i) { const E = []; if (i < 40) return E; const pk = (j, f) => [1, 2, 3].every(d => f(G, j, j - d) && f(G, j, j + d));
  const ui = [i, i - 1, i - 2].reduce((a, b) => (G.h[b] > G.h[a] ? b : a)), di = [i, i - 1, i - 2].reduce((a, b) => (G.l[b] < G.l[a] ? b : a)); let t = -1, d = -1;
  for (let j = i - 4; j >= i - 30 && (t < 0 || d < 0); j--) { if (t < 0 && pk(j, (g, a, b) => g.h[a] > g.h[b])) t = j; if (d < 0 && pk(j, (g, a, b) => g.l[a] < g.l[b])) d = j; }
  if (t >= 0 && G.h[ui] > G.h[t]) { if (G.rsi[ui] != null && G.rsi[t] != null && G.rsi[ui] < G.rsi[t] - 2) E.push("rsiuyumsuz"); const m = G.macd.line; if (m[ui] != null && m[t] != null && m[ui] < m[t]) E.push("macduyumsuz"); }
  if (d >= 0 && G.l[di] < G.l[d] && G.rsi[di] != null && G.rsi[d] != null && G.rsi[di] > G.rsi[d] + 2) E.push("rsiboga"); return E; }
// Kalite notu: olumlu − olumsuz etiket sayısı → A (≥ 2) · B (0–1) · C (< 0)
export const puan = et => (et || []).reduce((s, e) => s + (ETIKET[e]?.[1] || 0), 0);
export const kaliteNotu = et => { const p = puan(et); return p >= 2 ? "A" : p >= 0 ? "B" : "C"; };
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
  if (ctx.rs >= 80) E.push("rs80"); if (ctx.hmm === 0) E.push("hmmayi");
  if (ctx.derinlik?.ulasti && ctx.derinlik.a2 + ctx.derinlik.b2 < 1.5e5) E.push("incedefter");
  if (ctx.oi7 != null && gk.length > 8) { const p7 = gk.at(-1).c / gk.at(-8).c - 1; if (p7 > 0 && ctx.oi7 >= 0.1 && ctx.funding >= 0.0003) E.push("kaldirac"); if (p7 < 0 && ctx.oi7 <= -0.1) E.push("temizlik"); if (p7 < 0 && ctx.oi7 >= 0.1 && ctx.funding <= -0.0002) E.push("kisayigilma"); }
  if (ctx.gun && gk.length < 60) E.push("yeni"); if ([0, 6].includes(new Date(s.t).getUTCDay())) E.push("haftasonu");
  if (gk.length >= 140) { const gc = gk.map(m => m.c), n = gc.length - 1, e50 = ema(gc, 50)[n], h20 = gc.slice(-140).reduce((a, b) => a + b, 0) / 140; if (gc[n] > e50 && gc[n] > h20 && G.ema50[i] != null && G.c[i] > G.ema50[i]) E.push("mtfuyum"); else if (gc[n] < e50 && gc[n] < h20) E.push("mtfters"); }
  if (ctx.likUzun >= 2.5e5) E.push("likdalga"); if ((ctx.kilit || []).some(k => k.t >= s.t && k.t - s.t <= 6048e5 && k.p >= 0.01)) E.push("kilit"); if (ctx.stabil30 >= 0.02) E.push("stabilartis");
  if (gk.length >= 250) { const y = gk.slice(-365); if (gk.at(-1).c >= 0.97 * Math.max(...y.map(m => m.h))) E.push("zirve52"); }
  const pt = uyumsuz(G, i); for (const e of pt) E.push(e);
  if (gk.length > 50 && ctx.mcap >= 3e8 && gk.at(-1).q >= 1e7) { const n = gk.length - 1, ge = ema(gk.map(m => m.c), 21), g5 = ema(gk.map(m => m.c), 50); let adr = 0; for (let j = n - 19; j <= n; j++) adr += gk[j].h / gk[j].l - 1; if (adr / 20 > 0.03 && gk[n].c > ge[n] && gk[n].c > g5[n]) E.push("swing"); }
  if (utBot(G, i)) E.push("utbot"); if (gk.length > 120 && fincan(gk.map(m => m.c), gk.length - 1)) E.push("fincan");
  return E;
}
