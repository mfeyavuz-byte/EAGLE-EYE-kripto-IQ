// 3 durumlu Gauss HMM (gizli Markov): BTC günlük log getirileri → ayı / yatay / boğa olasılığı (Baum-Welch, ölçeklenmiş ileri-geri). ℹ️ bilgi + etiket.
export function hmm(x, it = 40) {
  const n = x.length, K = 3; if (n < 200) return null;
  const s = [...x].sort((a, b) => a - b), m0 = x.reduce((a, b) => a + b, 0) / n, v0 = x.reduce((a, b) => a + (b - m0) ** 2, 0) / n;
  let mu = [s[(n * 0.15) | 0], s[(n * 0.5) | 0], s[(n * 0.85) | 0]], v = [v0, v0, v0], pi = [1 / 3, 1 / 3, 1 / 3], A = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 0.9 : 0.05)));
  const N = (y, k) => Math.exp(-((y - mu[k]) ** 2) / (2 * v[k])) / Math.sqrt(2 * Math.PI * v[k]) + 1e-300; let g = [];
  for (let r = 0; r < it; r++) {
    const a = [], c = [], b = [], B = x.map(y => [N(y, 0), N(y, 1), N(y, 2)]);
    for (let t = 0; t < n; t++) { const at = [0, 1, 2].map(k => (t ? a[t - 1].reduce((S, aj, j) => S + aj * A[j][k], 0) : pi[k]) * B[t][k]); const ct = at[0] + at[1] + at[2]; c[t] = ct; a[t] = at.map(q => q / ct); }
    b[n - 1] = [1, 1, 1]; for (let t = n - 2; t >= 0; t--) b[t] = [0, 1, 2].map(i => [0, 1, 2].reduce((S, j) => S + A[i][j] * B[t + 1][j] * b[t + 1][j], 0) / c[t + 1]);
    g = a.map((at, t) => { const q = at.map((ak, k) => ak * b[t][k]), z = q[0] + q[1] + q[2]; return q.map(e => e / z); });
    const xs = [0, 1, 2].map(() => [0, 0, 0]); for (let t = 0; t < n - 1; t++) for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) xs[i][j] += (a[t][i] * A[i][j] * B[t + 1][j] * b[t + 1][j]) / c[t + 1];
    pi = g[0]; A = xs.map(row => { const z = row.reduce((p, q) => p + q, 0) || 1; return row.map(e => e / z); });
    for (let k = 0; k < K; k++) { let w = 0, sm = 0, sv = 0; for (let t = 0; t < n; t++) { w += g[t][k]; sm += g[t][k] * x[t]; } mu[k] = sm / w; for (let t = 0; t < n; t++) sv += g[t][k] * (x[t] - mu[k]) ** 2; v[k] = Math.max(sv / w, v0 * 0.02); }
  }
  const sira = [0, 1, 2].sort((p, q) => mu[p] - mu[q]), son = g[n - 1], o = sira.map(k => son[k]);
  return { durum: o.indexOf(Math.max(...o)), olas: o, mu: sira.map(k => mu[k]) };   // durum 0 ayı · 1 yatay · 2 boğa
}
export const HMM_AD = ["ayı", "yatay", "boğa"];
export const hmmBtc = kapanis => { const c = kapanis.slice(-1001), r = []; for (let i = 1; i < c.length; i++) r.push(Math.log(c[i] / c[i - 1])); return hmm(r); };
