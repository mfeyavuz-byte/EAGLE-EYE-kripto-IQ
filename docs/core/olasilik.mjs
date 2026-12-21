// Kazanma olasılığı (P3) — canlı karneden öğrenir. Kural: ≥ 200 sonuç VE sırayla yapılan sınamada taban orandan daha isabetli; yoksa gösterilmez.
export const GEREK = 200; const ISIN = 100, K0 = 20, KIS = 0.5;   // K0: küçük örneği tabana çeken ağırlık · KIS: etiketler birbirine bağlı, etkileri yarıya iner
const logit = p => Math.log(p / (1 - p)), sig = x => 1 / (1 + Math.exp(-x));
export const ozellik = k => [`${k.tf}|${k.kurulum}`, ...(k.et || []), ...(k.rj ? ["rj:" + k.rj] : [])];
export function ogren(L) { const S = new Map(), kaz = L.filter(k => k.net > 0).length, p0 = (kaz + 1) / (L.length + 2); for (const k of L) for (const o of ozellik(k)) { const x = S.get(o) || [0, 0]; x[0]++; if (k.net > 0) x[1]++; S.set(o, x); } return { p0, S }; }
export function tahmin(M, k) { let z = logit(M.p0); for (const o of ozellik(k)) { const x = M.S.get(o); if (x) z += KIS * (logit((x[1] + K0 * M.p0) / (x[0] + K0)) - logit(M.p0)); } return Math.min(0.95, Math.max(0.05, sig(z))); }
export function olasilikModeli(kapali) {
  const L = kapali.filter(k => Number.isFinite(k.net) && k.t1).sort((a, b) => a.t1 - b.t1), n = L.length, gun = new Set(L.map(k => Math.floor((k.t0 ?? k.t1) / 864e5))).size; if (n < GEREK || gun < 30) return { n, gun, hazir: false, neden: "az sonuç" };
  let a = 0, b = 0, m = 0; for (let i = ISIN; i < n; i++) { const M = ogren(L.slice(0, i).filter(x => x.t1 <= (L[i].t0 ?? L[i].t1))), y = L[i].net > 0 ? 1 : 0; a += (tahmin(M, L[i]) - y) ** 2; b += (M.p0 - y) ** 2; m++; }
  return { n, gun, brier: a / m, taban: b / m, hazir: a < b, neden: a < b ? "" : "taban oranı geçemedi", M: ogren(L) };
}
