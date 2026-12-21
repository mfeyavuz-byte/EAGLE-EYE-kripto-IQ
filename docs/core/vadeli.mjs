// Kaldıraçlı KÂĞIT model — yalnız simülasyon: gerçek emir, API anahtarı yok. Tanımlar: research/ON-KAYIT-TUR5.md
// yon: 1 = uzun, −1 = kısa. Uzun kurulumlar motor.mjs ile aynı; kısa kurulumlar onların aynası.
import { CIKIS, ISINMA, sayiTamam, uyanlar } from "./motor.mjs";
import { oncekiTepe } from "./gosterge.mjs";

export const KISA = {
  KIRILIM_K: { ad: "55 Mum Dip Kırılımı", acik: "Dip hacimle kırıldı" },
  TREND_K: { ad: "Aşağı Trend Dönüşü", acik: "Supertrend aşağı döndü, ADX güçlü" },
  GERICEK_K: { ad: "Tepki Satışı", acik: "Düşen trendde RSI 60'tan döndü" },
  TEPE_K: { ad: "Tepe Dönüşü", acik: "Üst Bollinger üstünden içeri döndü" },
  SIKISMA_K: { ad: "Aşağı Sıkışma Patlaması", acik: "Daralan bant aşağı açıldı" },
};
// PAY: giriş + çıkışta taker %0,05 ve kayma %0,05 (nominal üzerinden) · BAKIM: bakım marjı + tasfiye ücreti payı
export const V = { PAY: 0.002, BAKIM: 0.01, TAVAN: 10, HESAP: 5, TEMINAT: 0.5, TAMPON: 2, RISK: 0.0025, TOPRISK: 0.06, GUN: -0.03, HAFTA: -0.08, FUND: 0.0005, ENCOK: 15, BAS: 10000 };

const KURAL_K = {
  KIRILIM_K: (G, i) => G.c[i] < dip(G)[i] && G.q[i] > 1.5 * G.hacim20[i] && G.c[i] < G.ema200[i],
  TREND_K: (G, i) => G.st.yon[i] === -1 && G.st.yon[i - 1] === 1 && G.c[i] < G.ema200[i] && G.adx[i] > 20,
  GERICEK_K: (G, i) => G.ema50[i] < G.ema200[i] && G.c[i] < G.ema200[i] && G.rsi[i - 1] > 60 && G.rsi[i] <= 60,
  TEPE_K: (G, i) => G.c[i - 1] > G.bb.u[i - 1] && G.rsi[i - 1] > 70 && G.c[i] < G.bb.u[i],
  SIKISMA_K: (G, i) => G.dar[i - 1] && !G.dar[i] && G.c[i] < G.bb.m[i] && G.macd.hist[i] < 0 && G.macd.hist[i] < G.macd.hist[i - 1],
};
const dip = G => (G.dip55 ??= oncekiTepe(G.l.map(x => -x), 55).map(x => (x == null ? null : -x)));
export const uyanlarK = (G, i) => (i < ISINMA || !(G.atr[i] > 0) || dip(G)[i] == null || !sayiTamam(G, i) ? [] : Object.keys(KURAL_K).filter(k => KURAL_K[k](G, i)));
export const uyanlarV = (G, i) => [...uyanlar(G, i).map(k => [k, 1]), ...uyanlarK(G, i).map(k => [k, -1])];

export const planV = (giris, a, yon) => ({ giris, stop: giris - yon * CIKIS.STOP * a, hedef: giris + yon * CIKIS.HEDEF * a });

// Tek işlem, iki yön. Kötümser: aynı mumda önce stop; boşlukta açılış fiyatı. ters = giriş–çıkış arası en kötü ters hareket (çıkış mumunun tamamı dahil).
export function yurutV(G, g, a, tip, yon) {
  const { giris, stop: stop0, hedef: h0 } = planV(G.o[g], a, yon), hedefli = tip === "HEDEF", son = g + (hedefli ? CIKIS.HEDEF_MUM : CIKIS.IZ_MUM) - 1;
  if (!(stop0 > 0) || (hedefli && !(h0 > 0))) return null;
  let stop = stop0, uc = giris, ters = 0;
  for (let j = g; j < G.c.length; j++) {
    const kotu = yon > 0 ? G.l[j] : G.h[j], iyi = yon > 0 ? G.h[j] : G.l[j]; ters = Math.max(ters, yon * (giris - kotu) / giris);
    const bitir = (px, neden) => ({ giris, cikis: px, j, neden, ters, getiri: yon * (px / giris - 1), R: yon * (px - giris) / Math.abs(giris - stop0) });
    if (yon * (kotu - stop) <= 0) return bitir(j > g ? (yon > 0 ? Math.min(G.o[j], stop) : Math.max(G.o[j], stop)) : stop, stop !== stop0 ? "iz" : "stop");
    if (hedefli && yon * (iyi - h0) >= 0) return bitir(yon > 0 ? Math.max(G.o[j], h0) : Math.min(G.o[j], h0), "hedef");
    if (j >= son) return bitir(G.c[j], "süre");
    if (!hedefli) { uc = yon > 0 ? Math.max(uc, G.c[j]) : Math.min(uc, G.c[j]); const y = uc - yon * CIKIS.IZ * a; stop = yon > 0 ? Math.max(stop, y) : Math.min(stop, y); }
  }
  return null;
}

// Kaldıraç seçilmez, stoptan türer: tasfiye uzaklığı ≥ TAMPON × stop uzaklığı; tavan V.TAVAN. 1'in altı = pozisyon açılmaz.
export const kaldirac = (d, tavan = V.TAVAN) => Math.min(tavan, Math.floor(10 / (V.TAMPON * d + V.BAKIM)) / 10);
export const tasfiyeUzak = L => 1 / L - V.BAKIM;                       // girişe göre ters hareket oranı
export const tasfiye = (giris, L, yon) => giris * (1 - yon * tasfiyeUzak(L));
// Nominale göre net sonuç. fon = tutulan süredeki funding toplamı (uzun öder, kısa alır). Tasfiyede teminatın tamamı gider.
export const netV = (r, L, yon, fon = 0) => (r.ters >= tasfiyeUzak(L) ? { net: -1 / L - V.PAY / 2, tasfiye: true } : { net: r.getiri - V.PAY - yon * fon, tasfiye: false });
