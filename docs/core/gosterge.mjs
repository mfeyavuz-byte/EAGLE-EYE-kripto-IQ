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
