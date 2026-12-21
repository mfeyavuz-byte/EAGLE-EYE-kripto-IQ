// Karar motoru — site, bot ve ölçüm AYNI dosyayı kullanır. Yalnız spot ALIM + çıkış. Tanımlar: research/ON-KAYIT-2026-12-20.md
// Mum: { t, o, h, l, c, v, q, kapali }  (t = açılış ms, q = USDT hacmi)
import { sma, ema, rsi, macd, atr, bollinger, keltner, adx, supertrend, oncekiTepe } from "./gosterge.mjs";

export const SURUM = 1;      // kural sürümü: kurulum ya da çıkış kuralı değişince +1 (test/sayim.test.mjs özeti denetler)
export const ISINMA = 210;   // EMA200 oturmadan sinyal yok
export const CIKIS = { STOP: 2, HEDEF: 3, HEDEF_MUM: 20, IZ: 3, IZ_MUM: 100 };

export const KURULUMLAR = {
  KIRILIM: { ad: "55 Mum Kırılımı", acik: "Tepe hacimle kırıldı" },
  TREND: { ad: "Trend Dönüşü", acik: "Supertrend yukarı döndü, ADX güçlü" },
  GERICEK: { ad: "Geri Çekilme", acik: "Yükselen trendde RSI 40'tan döndü" },
  DIP: { ad: "Dip Dönüşü", acik: "Alt Bollinger altından içeri döndü" },
  SIKISMA: { ad: "Sıkışma Patlaması", acik: "Daralan bant yukarı açıldı" },
};

// Ölçümü geçen "tf|kurulum" çiftleri (research/sonuc). Boş = hiçbiri kanıtlanmadı → hepsi ℹ️ bilgi; ekleme yalnız ölçüm + kullanıcı onayıyla
export const KANIT = new Set([]);

export function hesapla(m) {
  const o = m.map(x => x.o), h = m.map(x => x.h), l = m.map(x => x.l), c = m.map(x => x.c), q = m.map(x => x.q), aq = m.map(x => x.aq);
  const bb = bollinger(c), kc = keltner(h, l, c);
  return {
    t: m.map(x => x.t), o, h, l, c, q, aq, ema21: ema(c, 21), ema50: ema(c, 50), ema200: ema(c, 200), rsi: rsi(c), macd: macd(c), atr: atr(h, l, c),
    bb, dar: bb.u.map((u, i) => u != null && kc.u[i] != null && u < kc.u[i] && bb.l[i] > kc.l[i]),
    adx: adx(h, l, c).adx, atr10: atr(h, l, c, 10), st: supertrend(h, l, c), tepe55: oncekiTepe(h, 55), hacim20: sma(q, 20),
  };
}

const KURAL = {
  KIRILIM: (G, i) => G.c[i] > G.tepe55[i] && G.q[i] > 1.5 * G.hacim20[i] && G.c[i] > G.ema200[i],
  TREND: (G, i) => G.st.yon[i] === 1 && G.st.yon[i - 1] === -1 && G.c[i] > G.ema200[i] && G.adx[i] > 20,
  GERICEK: (G, i) => G.ema50[i] > G.ema200[i] && G.c[i] > G.ema200[i] && G.rsi[i - 1] < 40 && G.rsi[i] >= 40,
  DIP: (G, i) => G.c[i - 1] < G.bb.l[i - 1] && G.rsi[i - 1] < 30 && G.c[i] > G.bb.l[i],
  SIKISMA: (G, i) => G.dar[i - 1] && !G.dar[i] && G.c[i] > G.bb.m[i] && G.macd.hist[i] > 0 && G.macd.hist[i] > G.macd.hist[i - 1],
};

// Sayı denetçisi (eğitim kuralı 10): sıfır/NaN fiyat ya da > %80 tek mum değişimi (token takası, bozuk veri) → sinyal yok
export const sayiTamam = (G, i) => G.c[i] > 0 && G.c[i - 1] > 0 && Number.isFinite(G.atr[i]) && Math.abs(G.c[i] / G.c[i - 1] - 1) <= 0.8;
export const uyanlar = (G, i) => (i < ISINMA || !(G.atr[i] > 0) || !sayiTamam(G, i) ? [] : Object.keys(KURAL).filter(k => KURAL[k](G, i)));

// Seviyeler: canlıda giriş = anlık fiyat, ölçümde = sonraki mumun açılışı
export const plan = (giris, a) => ({ giris, stop: giris - CIKIS.STOP * a, hedef: giris + CIKIS.HEDEF * a, r: CIKIS.HEDEF / CIKIS.STOP });

// Tek işlemi yürüt: g = giriş mumu, a = sinyal mumunun ATR'si. Kötümser: aynı mumda önce stop; boşlukta açılış fiyatı. Veri biterse null (açık işlem).
export function yurut(G, g, a, tip) {
  const giris = G.o[g], hedef = tip === "HEDEF" ? giris + CIKIS.HEDEF * a : Infinity, son = g + (tip === "HEDEF" ? CIKIS.HEDEF_MUM : CIKIS.IZ_MUM) - 1;
  const stop0 = giris - CIKIS.STOP * a; let stop = stop0, tepe = giris;
  if (!(stop0 > 0)) return null;
  for (let j = g; j < G.c.length; j++) {
    const bitir = (px, neden) => ({ giris, cikis: px, j, neden, getiri: px / giris - 1, R: (px - giris) / (giris - stop0) });
    if (G.l[j] <= stop) return bitir(j > g ? Math.min(G.o[j], stop) : stop, stop > stop0 ? "iz" : "stop");
    if (G.h[j] >= hedef) return bitir(Math.max(G.o[j], hedef), "hedef");
    if (j >= son) return bitir(G.c[j], "süre");
    if (tip === "IZ") { tepe = Math.max(tepe, G.c[j]); stop = Math.max(stop, tepe - CIKIS.IZ * a); }
  }
  return null;
}

// Kademeli kâr alma GÖLGESİ (eğitim kuralı 8; gerçek çıkışı değiştirmez): %25 +1R'de (stop başa baş), %25 +2R'de, kalan EMA21 altı kapanışta. R = 2 ATR.
export function kademeli(G, g, a) {
  const giris = G.o[g], R = CIKIS.STOP * a; let stop = giris - R, kalan = 1, top = 0, k = 0;
  if (!(stop > 0)) return null;
  for (let j = g; j < G.c.length && j < g + CIKIS.IZ_MUM; j++) {
    if (G.l[j] <= stop) { const px = j > g ? Math.min(G.o[j], stop) : stop; return { getiri: top + kalan * (px / giris - 1), j }; }
    for (const [hedef, pay] of [[giris + R, 0.25], [giris + 2 * R, 0.25]].slice(k)) if (G.h[j] >= hedef) { top += pay * (Math.max(G.o[j], hedef) / giris - 1); kalan -= pay; k++; stop = Math.max(stop, giris); }
    if (k && G.ema21[j] != null && G.c[j] < G.ema21[j]) return { getiri: top + kalan * (G.c[j] / giris - 1), j };
  }
  return g + CIKIS.IZ_MUM <= G.c.length ? { getiri: top + kalan * (G.c[g + CIKIS.IZ_MUM - 1] / giris - 1), j: g + CIKIS.IZ_MUM - 1 } : null;
}

// Heikin-Ashi + UT Bot (anahtar 1, ATR 10, HA kaynak) + EMA 8 > 21 (eğitim kuralı 9) — giriş/stop GERÇEK fiyattan kalır
export function utBot(G, i, key = 1, n = 10) {
  if (i < 30) return false; let ho = G.o[0], hc = (G.o[0] + G.h[0] + G.l[0] + G.c[0]) / 4, st = hc, po = ho, pc = hc;
  for (let j = 1; j <= i; j++) { po = ho; pc = hc; hc = (G.o[j] + G.h[j] + G.l[j] + G.c[j]) / 4; ho = (po + pc) / 2; const L = key * (G.atr10?.[j] ?? G.atr[j] ?? 0);
    st = hc > st && pc > st ? Math.max(st, hc - L) : hc < st && pc < st ? Math.min(st, hc + L) : hc > st ? hc - L : hc + L; }
  const e8 = ema(G.c.slice(0, i + 1), 8)[i]; return hc > st && hc > ho && e8 > G.ema21[i];
}

// Fincan-kulp (eğitim kuralı 11, günlük kapanışlar)
export function fincan(c, i) {
  if (i < 120) return false; const a = Math.max(0, i - 260); let L = a; for (let j = a; j <= i - 40; j++) if (c[j] > c[L]) L = j;
  let R = -1; for (let j = i - 25; j <= i - 5; j++) if (j > L && (R < 0 || c[j] > c[R])) R = j; if (R < 0 || R - L < 35 || c[R] < c[L] * 0.95) return false;
  let B = L; for (let j = L; j <= R; j++) if (c[j] < c[B]) B = j; const d = 1 - c[B] / c[L]; if (d < 0.12 || d > 0.5) return false;
  let hl = Infinity; for (let j = R; j <= i; j++) hl = Math.min(hl, c[j]); return hl >= c[R] * 0.85 && hl >= c[B] + 0.5 * (c[L] - c[B]) && c[i] >= c[R] * 0.97;
}

// Rejim: BTC günlük kapanışları → uyarı ekler, sinyali silmez
export function rejim(gunlukKapanis) {
  const i = gunlukKapanis.length - 1, s = sma(gunlukKapanis, 200)[i], e21 = ema(gunlukKapanis, 21)[i], e50 = ema(gunlukKapanis, 50)[i], c = gunlukKapanis[i];
  if (s == null) return { durum: "BİLİNMİYOR", not: "BTC geçmişi yetersiz" };
  if (c < s && c < e21 && c < e50) return { durum: "RİSK KAPALI", not: "BTC 200 gün ortalamasının ve EMA 21/50'nin altında — temkinli ol" };
  if (c > s && e21 > e50) return { durum: "RİSK AÇIK", not: "BTC yükselen trendde" };
  return { durum: "KARARSIZ", not: "BTC yönü net değil" };
}

// Canlı tarama: son `geri` KAPALI mumda oluşan ve hâlâ açık (stop/hedef/süre dolmamış) + şu an OLUŞAN (kapanmadı, kesinleşmedi) kurulumlar
// sapma = fiyat sinyalden bu yana kaç ATR uzaklaştı (büyükse giriş kaçmış / sinyal bozulmuş)
export function tara(coin, tf, mumlar, geri = 1, G = null) {
  if (mumlar.length < ISINMA + 2) return [];
  G ??= hesapla(mumlar); const n = mumlar.length - 1, canli = !mumlar[n].kapali, ik = canli ? n - 1 : n, px = G.c[n], out = [], var_ = new Set();
  const ekle = (i, kesin) => { for (const k of uyanlar(G, i)) {
    if (var_.has(k)) continue; var_.add(k);
    if (kesin && i < n && yurut(G, i + 1, G.atr[i], "HEDEF")) continue;   // çoktan sonuçlandı
    out.push({ id: `${coin}|${tf}|${k}|${G.t[i]}`, coin, tf, kurulum: k, kanit: KANIT.has(`${tf}|${k}`), kesin, i, t: G.t[i], yas: ik - i, fiyat: px, atr: G.atr[i], sapma: (px - G.c[i]) / G.atr[i], ...plan(kesin ? (i < n ? G.o[i + 1] : G.c[i]) : px, G.atr[i]) });
  } };
  for (let i = ik; i > ik - geri; i--) ekle(i, true);
  if (canli) ekle(n, false);
  return out;
}

// Göreli güç: ağırlıklı getiri (son çeyrek ×2) → evrende 1–99
export function rsPuan(c) { const n = c.length - 1, b = k => (n - k >= 0 ? c[n] / c[n - k] - 1 : null), x = [b(63), b(63), b(126), b(189), b(252)].filter(v => v != null); return x.length ? x.reduce((a, v) => a + v, 0) / x.length : null; }
export function rsSirala(puan) { const L = Object.entries(puan).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]); return Object.fromEntries(L.map(([k], i) => [k, L.length < 2 ? 50 : Math.round(1 + 98 * i / (L.length - 1))])); }
