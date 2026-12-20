// Karar motoru — site, bot ve ölçüm AYNI dosyayı kullanır. Yalnız spot ALIM + çıkış. Tanımlar: research/ON-KAYIT-2026-12-20.md
// Mum: { t, o, h, l, c, v, q, kapali }  (t = açılış ms, q = USDT hacmi)
import { sma, ema, rsi, macd, atr, bollinger, keltner, adx, supertrend, oncekiTepe } from "./gosterge.mjs";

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
  const o = m.map(x => x.o), h = m.map(x => x.h), l = m.map(x => x.l), c = m.map(x => x.c), q = m.map(x => x.q);
  const bb = bollinger(c), kc = keltner(h, l, c);
  return {
    t: m.map(x => x.t), o, h, l, c, q, ema21: ema(c, 21), ema50: ema(c, 50), ema200: ema(c, 200), rsi: rsi(c), macd: macd(c), atr: atr(h, l, c),
    bb, dar: bb.u.map((u, i) => u != null && kc.u[i] != null && u < kc.u[i] && bb.l[i] > kc.l[i]),
    adx: adx(h, l, c).adx, st: supertrend(h, l, c), tepe55: oncekiTepe(h, 55), hacim20: sma(q, 20),
  };
}

const KURAL = {
  KIRILIM: (G, i) => G.c[i] > G.tepe55[i] && G.q[i] > 1.5 * G.hacim20[i] && G.c[i] > G.ema200[i],
  TREND: (G, i) => G.st.yon[i] === 1 && G.st.yon[i - 1] === -1 && G.c[i] > G.ema200[i] && G.adx[i] > 20,
  GERICEK: (G, i) => G.ema50[i] > G.ema200[i] && G.c[i] > G.ema200[i] && G.rsi[i - 1] < 40 && G.rsi[i] >= 40,
  DIP: (G, i) => G.c[i - 1] < G.bb.l[i - 1] && G.rsi[i - 1] < 30 && G.c[i] > G.bb.l[i],
  SIKISMA: (G, i) => G.dar[i - 1] && !G.dar[i] && G.c[i] > G.bb.m[i] && G.macd.hist[i] > 0 && G.macd.hist[i] > G.macd.hist[i - 1],
};

export const uyanlar = (G, i) => (i < ISINMA || !(G.atr[i] > 0) ? [] : Object.keys(KURAL).filter(k => KURAL[k](G, i)));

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
