// Süzgeç modelleri (paketsiz): sırt regresyonu ve derinlik 2 ağaç topluluğu. X: özellik satırları, y: hedef, w: ağırlık
const med = v => { const s = v.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
export function agacEgit(X, y, w, { T = 150, hiz = 0.05, kutu = 24, lam = 50, pay = 0.02 } = {}) {
  const n = X.length, p = X[0].length, M = Array.from({ length: p }, (_, j) => med(X.map(x => x[j]))), K = [], B = [];
  for (let j = 0; j < p; j++) { const v = Float64Array.from(X, x => (Number.isFinite(x[j]) ? x[j] : M[j])), s = Float64Array.from(v).sort(), k = [...new Set(Array.from({ length: kutu - 1 }, (_, q) => s[Math.floor(n * (q + 1) / kutu)]))]; K.push(k); const b = new Uint8Array(n); for (let i = 0; i < n; i++) { let q = 0; while (q < k.length && v[i] > k[q]) q++; b[i] = q; } B.push(b); }
  const W = w.reduce((a, b) => a + b, 0), taban = y.reduce((s, v, i) => s + v * w[i], 0) / W, r = Float64Array.from(y, v => v - taban), agac = [], enAz = pay * W;
  const bol = idx => { let sw = 0, sg = 0; for (const i of idx) { sw += w[i]; sg += w[i] * r[i]; } const ana = sg * sg / (sw + lam); let e = { kaz: 0 }; const hw = new Float64Array(kutu + 1), hg = new Float64Array(kutu + 1);
    for (let j = 0; j < p; j++) { hw.fill(0); hg.fill(0); const b = B[j]; for (const i of idx) { hw[b[i]] += w[i]; hg[b[i]] += w[i] * r[i]; } let a = 0, g = 0; for (let q = 0; q < K[j].length; q++) { a += hw[q]; g += hg[q]; if (a < enAz || sw - a < enAz) continue; const kz = g * g / (a + lam) + (sg - g) ** 2 / (sw - a + lam) - ana; if (kz > e.kaz) e = { kaz: kz, j, q, l: g / (a + lam), r: (sg - g) / (sw - a + lam) }; } } return { ...e, deger: sg / (sw + lam) }; };
  const hepsi = Array.from({ length: n }, (_, i) => i);
  for (let t = 0; t < T; t++) { const k = bol(hepsi); if (!k.kaz) break; const L = [], Rr = []; for (const i of hepsi) (B[k.j][i] <= k.q ? L : Rr).push(i);
    const dal = I => { const d = bol(I); return d.kaz ? [d.j, K[d.j][d.q], hiz * d.l, hiz * d.r, d.q] : [0, 0, hiz * d.deger, hiz * d.deger, 255]; }, l = dal(L), s = dal(Rr);
    for (const i of L) r[i] -= B[l[0]][i] <= l[4] ? l[2] : l[3]; for (const i of Rr) r[i] -= B[s[0]][i] <= s[4] ? s[2] : s[3]; agac.push([k.j, K[k.j][k.q], l.slice(0, 4), s.slice(0, 4)]); }
  return { med: M, taban, agac };
}
export function sirtEgit(X, y, w, lam = 100) {
  const n = X.length, p = X[0].length, M = [], O = [], S = []; for (let j = 0; j < p; j++) { M.push(med(X.map(x => x[j]))); const v = X.map(x => (Number.isFinite(x[j]) ? x[j] : M[j])), o = v.reduce((a, b) => a + b, 0) / n; O.push(o); S.push(Math.sqrt(v.reduce((a, b) => a + (b - o) ** 2, 0) / n) || 1); }
  const f = x => { const z = x.map((v, j) => Math.max(-3, Math.min(3, ((Number.isFinite(v) ? v : M[j]) - O[j]) / S[j]))); return [1, ...z, ...z.map(v => v * v - 1)]; }, q = 2 * p + 1, A = Array.from({ length: q }, () => new Float64Array(q + 1));
  for (let i = 0; i < n; i++) { const z = f(X[i]); for (let a = 0; a < q; a++) { const c = w[i] * z[a]; for (let b = a; b < q; b++) A[a][b] += c * z[b]; A[a][q] += c * y[i]; } } for (let a = 0; a < q; a++) { for (let b = 0; b < a; b++) A[a][b] = A[b][a]; if (a) A[a][a] += lam; else A[a][a] += 1e-9; }
  for (let a = 0; a < q; a++) { let m = a; for (let b = a + 1; b < q; b++) if (Math.abs(A[b][a]) > Math.abs(A[m][a])) m = b; [A[a], A[m]] = [A[m], A[a]]; for (let b = 0; b < q; b++) if (b !== a) { const k = A[b][a] / A[a][a]; if (k) for (let c = a; c <= q; c++) A[b][c] -= k * A[a][c]; } } const B = A.map((r, a) => r[q] / r[a]);
  return x => f(x).reduce((s, v, a) => s + v * B[a], 0);
}
