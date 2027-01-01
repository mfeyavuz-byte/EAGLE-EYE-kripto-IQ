// Günlük sağlama: dünkü sinyaller baştan hesaplanır, botun kaydıyla karşılaştırılır (saf). Bot canlıyken bir mum kaçırdıysa ya da veri farklı geldiyse burada görünür.
import { hesapla, uyanlar, ISINMA } from "./motor.mjs"; import { TF_MS } from "./veri.mjs";
const PEN = 500;
// kayit: botun açık + kapanan işlemleri · ilk/son: botun bu seride işlediği ilk ve son mum. Canlı seri 500→600 mum arasında büyüdüğü için 500 / 499 / (varsa) 600 pencere sınırında değişen sinyal hata sayılmaz.
export function sagla(coin, tf, m, { bas, bit, ilk, son, kayit }) {
  const ms = TF_MS[tf], K = kayit.filter(a => a.coin === coin && a.tf === tf), o = { mum: 0, sinyal: 0, eksik: [], fazla: [] };
  for (let i = ISINMA; i < m.length; i++) { const t = m[i].t, t0 = t + ms; if (t0 < bas || t0 >= bit || !(t > ilk) || !(t <= son) || i < PEN - 1 || (m[i + 1] && m[i + 1].t !== t0)) continue; o.mum++;
    const u = n => { const d = m.slice(i - n + 1, i + 1); return uyanlar(hesapla(d), d.length - 1); }, A = u(PEN), B = u(PEN - 1), C = i >= 599 ? u(600) : A, var_ = K.filter(a => a.t === t).map(a => a.kurulum); o.sinyal += var_.length;
    for (const k of A) if (B.includes(k) && C.includes(k) && !var_.includes(k) && !K.some(a => a.kurulum === k && a.t < t && (a.t1 == null || a.t1 > t0))) o.eksik.push({ coin, tf, k, t });
    for (const k of var_) if (!A.includes(k) && !B.includes(k) && !C.includes(k)) o.fazla.push({ coin, tf, k, t }); }
  return o;
}
