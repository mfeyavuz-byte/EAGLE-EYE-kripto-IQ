// Göstergeler — saf, tam hassasiyet (yuvarlama yok: düşük fiyatlı coinler bozulmasın). Tanımlar TradingView ile aynı (Wilder RMA).
// Girdi dizileri; hesaplanamayan yer null. Hepsi nedensel: i. değer yalnız 0..i mumlarını kullanır.

export function sma(x, n) {
  const o = new Array(x.length).fill(null); let s = 0, k = 0;
  for (let i = 0; i < x.length; i++) {
    if (x[i] == null) { s = 0; k = 0; continue; }
    s += x[i]; k++;
    if (k > n) { s -= x[i - n]; k = n; }
    if (k === n) o[i] = s / n;
  }
  return o;
}

// ilk değer = ilk n'in basit ortalaması, sonra üstel (a = 2/(n+1) EMA, 1/n RMA)
function ustel(x, n, a) {
  const o = new Array(x.length).fill(null); let s = 0, k = 0, p = null;
  for (let i = 0; i < x.length; i++) {
    if (x[i] == null) continue;
    if (p == null) { s += x[i]; if (++k === n) o[i] = p = s / n; }
    else o[i] = p = x[i] * a + p * (1 - a);
  }
  return o;
}
export const ema = (x, n) => ustel(x, n, 2 / (n + 1));
export const rma = (x, n) => ustel(x, n, 1 / n);

export function std(x, n) {
  const m = sma(x, n);
  return m.map((u, i) => { if (u == null) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += (x[k] - u) ** 2; return Math.sqrt(s / n); });
}

export function rsi(c, n = 14) {
  const u = c.map((v, i) => (i ? Math.max(0, v - c[i - 1]) : null)), d = c.map((v, i) => (i ? Math.max(0, c[i - 1] - v) : null));
  const U = rma(u, n), D = rma(d, n);
  return U.map((v, i) => (v == null ? null : D[i] === 0 ? (v === 0 ? 50 : 100) : 100 - 100 / (1 + v / D[i])));
}

export function macd(c, f = 12, s = 26, g = 9) {
  const F = ema(c, f), S = ema(c, s), line = F.map((v, i) => (v == null || S[i] == null ? null : v - S[i])), sig = ema(line, g);
  return { line, sig, hist: line.map((v, i) => (v == null || sig[i] == null ? null : v - sig[i])) };
}

export const tr = (h, l, c) => h.map((v, i) => (i ? Math.max(v - l[i], Math.abs(v - c[i - 1]), Math.abs(l[i] - c[i - 1])) : v - l[i]));
export const atr = (h, l, c, n = 14) => rma(tr(h, l, c), n);

export function bollinger(c, n = 20, k = 2) {
  const m = sma(c, n), s = std(c, n);
  return { m, u: m.map((v, i) => (v == null ? null : v + k * s[i])), l: m.map((v, i) => (v == null ? null : v - k * s[i])) };
}
export function keltner(h, l, c, n = 20, k = 1.5) {
  const m = ema(c, n), a = atr(h, l, c, n);
  return { m, u: m.map((v, i) => (v == null || a[i] == null ? null : v + k * a[i])), l: m.map((v, i) => (v == null || a[i] == null ? null : v - k * a[i])) };
}

export function adx(h, l, c, n = 14) {
  const pd = h.map((v, i) => { if (!i) return null; const a = v - h[i - 1], b = l[i - 1] - l[i]; return a > b && a > 0 ? a : 0; });
  const nd = h.map((v, i) => { if (!i) return null; const a = v - h[i - 1], b = l[i - 1] - l[i]; return b > a && b > 0 ? b : 0; });
  const T = tr(h, l, c); T[0] = null;
  const A = rma(T, n), P = rma(pd, n), N = rma(nd, n);
  const pdi = P.map((v, i) => (v == null ? null : A[i] ? 100 * v / A[i] : 0)), ndi = N.map((v, i) => (v == null ? null : A[i] ? 100 * v / A[i] : 0));
  const dx = pdi.map((v, i) => (v == null ? null : v + ndi[i] ? 100 * Math.abs(v - ndi[i]) / (v + ndi[i]) : 0));
  return { pdi, ndi, adx: rma(dx, n) };
}

// yon: 1 yukarı, -1 aşağı; st = izleyen çizgi
export function supertrend(h, l, c, n = 10, k = 3) {
  const A = atr(h, l, c, n), st = new Array(c.length).fill(null), yon = new Array(c.length).fill(null); let U = null, L = null;
  for (let i = 0; i < c.length; i++) {
    if (A[i] == null) continue;
    const m = (h[i] + l[i]) / 2, u = m + k * A[i], d = m - k * A[i];
    if (U == null) { U = u; L = d; yon[i] = 1; st[i] = L; continue; }
    const pU = U, pL = L;
    U = u < pU || c[i - 1] > pU ? u : pU; L = d > pL || c[i - 1] < pL ? d : pL;
    yon[i] = yon[i - 1] === -1 ? (c[i] > U ? 1 : -1) : (c[i] < L ? -1 : 1);
    st[i] = yon[i] === 1 ? L : U;
  }
  return { st, yon };
}

// önceki n mumun en yüksek tepesi (bu mum hariç)
export function oncekiTepe(h, n) {
  const o = new Array(h.length).fill(null), q = [];
  for (let i = 0; i < h.length; i++) {
    while (q.length && q[0] < i - n) q.shift();
    if (i >= n) o[i] = h[q[0]];
    while (q.length && h[q.at(-1)] <= h[i]) q.pop();
    q.push(i);
  }
  return o;
}

// ZigZag: yüzde eşiğini aşan dönüşlerle tepe/dip noktaları → [{ i, p, tip: "T" | "D" }]
export function zigzag(h, l, esik = 0.08) {
  const P = []; let yon = 0, ui = 0, up = h[0], di = 0, dp = l[0];
  for (let i = 1; i < h.length; i++) {
    if (h[i] > up) { up = h[i]; ui = i; } if (l[i] < dp) { dp = l[i]; di = i; }
    if (yon >= 0 && l[i] <= up * (1 - esik) && ui >= di) { P.push({ i: ui, p: up, tip: "T" }); yon = -1; dp = l[i]; di = i; }
    else if (yon <= 0 && h[i] >= dp * (1 + esik) && di >= ui) { P.push({ i: di, p: dp, tip: "D" }); yon = 1; up = h[i]; ui = i; }
  }
  return P;
}
// Elliott (yalnız bilgi): son ZigZag noktalarında itki dalgası kuralları (2. dalga başlangıcın altına inmez, 3. en kısa değil, 4. dalga 1. tepeyle çakışmaz)
export function elliott(h, l, c, esik = 0.08) {
  const P = zigzag(h, l, esik), s = P.slice(-6), son = c.at(-1);
  if (s.length === 6 && s[0].tip === "D") { const [d0, t1, d2, t3, d4, t5] = s.map(x => x.p), w1 = t1 - d0, w3 = t3 - d2, w5 = t5 - d4;
    if (d2 > d0 && d4 > t1 && t3 > t1 && t5 > t3 && w3 >= Math.min(w1, w5)) return "Elliott: 5 dalgalık yükseliş tamamlanmış görünüyor; düzeltme (A-B-C) riski."; }
  const u = P.slice(-3); if (u.length === 3 && u[0].tip === "D" && u[2].tip === "D" && u[2].p > u[0].p && son > u[1].p) return "Elliott: 1-2 dalgası sonrası 3. dalga başlamış olabilir (en güçlü dalga).";
  return null;
}

// Sabitlenmiş VWAP: bas indeksinden itibaren Σ(USDT hacim) / Σ(USDT hacim / tipik fiyat)
export function vwapSabit(h, l, c, q, bas) { const o = new Array(c.length).fill(null); let a = 0, b = 0; for (let i = Math.max(0, bas); i < c.length; i++) { const tp = (h[i] + l[i] + c[i]) / 3; if (!(q[i] > 0) || !(tp > 0)) { o[i] = b ? a / b : null; continue; } a += q[i]; b += q[i] / tp; o[i] = a / b; } return o; }
// Hacim profili: [bas, son) aralığında fiyat kovalarına USDT hacim → { kova: [{ alt, ust, v }], poc, vah, val } (değer alanı %70)
export function hacimProfil(h, l, c, q, bas, son, n = 24) {
  let hi = -Infinity, lo = Infinity; for (let i = bas; i < son; i++) { hi = Math.max(hi, h[i]); lo = Math.min(lo, l[i]); } if (!(hi > lo)) return null;
  const w = (hi - lo) / n, K = Array.from({ length: n }, (_, k) => ({ alt: lo + k * w, ust: lo + (k + 1) * w, v: 0 }));
  for (let i = bas; i < son; i++) { const a = Math.max(0, Math.floor((l[i] - lo) / w)), b = Math.min(n - 1, Math.floor((h[i] - lo) / w)), pay = (q[i] || 0) / (b - a + 1); for (let k = a; k <= b; k++) K[k].v += pay; }
  const top = K.reduce((s, k) => s + k.v, 0); let p = 0; K.forEach((k, i) => { if (k.v > K[p].v) p = i; }); let a = p, b = p, v = K[p].v;
  while (v < top * 0.7 && (a > 0 || b < n - 1)) { const x = a > 0 ? K[a - 1].v : -1, y = b < n - 1 ? K[b + 1].v : -1; if (x >= y) v += K[--a].v; else v += K[++b].v; }
  return { kova: K, poc: (K[p].alt + K[p].ust) / 2, val: K[a].alt, vah: K[b].ust };
}
// Ichimoku (9, 26, 52): bulut 26 mum ileri kaydırılır → dizi indeksi i'de çizilecek değerler
export function ichimoku(h, l, c, t = 9, k = 26, b = 52) {
  const orta = n => h.map((_, i) => { if (i < n - 1) return null; let H = -Infinity, L = Infinity; for (let j = i - n + 1; j <= i; j++) { H = Math.max(H, h[j]); L = Math.min(L, l[j]); } return (H + L) / 2; });
  const T = orta(t), K = orta(k), B = orta(b), A = T.map((v, i) => (v == null || K[i] == null ? null : (v + K[i]) / 2)), ileri = x => x.map((_, i) => (i >= k ? x[i - k] : null));
  return { tenkan: T, kijun: K, spanA: ileri(A), spanB: ileri(B) };
}
