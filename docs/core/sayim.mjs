// Bağımsız sonuç sayımı: aynı gün açılan sinyaller birlikte hareket eder → bir gün = bir küme. Kapılar (Kelly, eksi karne freni) sonuç değil GÜN sayar.
export const GEREK_GUN = 30; const TUT = 90, gunu = t => Math.floor(t / 864e5);
// x.gl: [gün, işlem, net toplamı] (son TUT gün)
export function gunEkle(x, t0, net) { const g = gunu(t0), L = (x.gl ??= []), y = L.find(z => z[0] === g); if (y) { y[1]++; y[2] = +(y[2] + net).toFixed(6); } else { L.push([g, 1, +net.toFixed(6)]); if (L.length > TUT) L.shift(); } }
export const gunSay = x => x?.gl?.length || 0;
const T90 = [6.31, 2.92, 2.35, 2.13, 2.02, 1.94, 1.89, 1.86, 1.83, 1.81, 1.8, 1.78, 1.77, 1.76, 1.75, 1.75, 1.74, 1.73, 1.73, 1.72];
// Ortalama netin %90 aralığı (gün kümeli). 5 günden azsa null.
export function aralik(x) { const L = x?.gl || [], g = L.length; if (g < 5) return null; const n = L.reduce((s, y) => s + y[1], 0), o = L.reduce((s, y) => s + y[2], 0) / n, v = L.reduce((s, y) => s + (y[2] - o * y[1]) ** 2, 0) * g / (g - 1), h = (T90[g - 2] ?? 1.67) * Math.sqrt(v) / n; return [o - h, o + h]; }
// Defterde gün kaydı yoksa kapananlardan kurar (bir kez)
export function gunKur(D) { for (const k in D.karne) if (!D.karne[k].gl) { D.karne[k].gl = []; for (const x of [...D.kapali].reverse()) if (`${x.tf}|${x.kurulum}` === k) gunEkle(D.karne[k], x.t0, x.net); } }
// Gidiş-dönüş gerçek maliyet: komisyon 2 × %0,10 + tam spread + ±%2 derinlikte emrin payı kadar fiyat etkisi (500 $ emir)
export const gercekMaliyet = (spread, der, tutar = 500) => (Number.isFinite(spread) && spread >= 0 ? +(0.002 + spread + (der?.a2 > 0 && der?.b2 > 0 ? 0.01 * (Math.min(1, tutar / der.a2) + Math.min(1, tutar / der.b2)) : 0)).toFixed(6) : null);
// Kural sürümü değişince eski karne arşive, yenisi sıfırdan; eski sürümle açılan işlem yeni karneye yazılmaz
export function surumle(D, sr) { if (D.sr != null && D.sr !== sr) { (D.eski ??= {})[D.sr] = { karne: D.karne, etiket: D.etiket }; D.karne = {}; if (D.etiket) D.etiket = {}; if (D.golge) D.golge = {}; } D.sr = sr; }
