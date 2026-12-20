// Akış denetimi: node tools/akis-denet.mjs — WebSocket mumları REST ile aynı mı, bağlantı koparılınca toparlıyor mu (1 dk mumla, ~3,5 dk)
import { Akis, mumlar, TF_MS } from "../docs/core/veri.mjs";
TF_MS["1m"] = 6e4;
const S = ["BTCUSDT", "ETHUSDT", "SOLUSDT"], D = [], A = new Akis({ semboller: S, tfler: ["1m"], gecmisMum: 50, olay: { durum: d => D.push(d) } });
const bekle = ms => new Promise(r => setTimeout(r, ms));
await A.baslat(); await bekle(70000); A.ws.close(); await bekle(135000);
let fark = 0, n = 0;
for (const s of S) { const r = new Map((await mumlar(s, "1m", 50)).map(m => [m.t, m])), d = A.al(s, "1m"); for (const m of d.filter(m => m.kapali).slice(-8)) { const x = r.get(m.t); if (!x) continue; n++; if (["o", "h", "l", "c", "q"].some(k => Math.abs(m[k] - x[k]) > 1e-9 * Math.abs(x[k]))) { fark++; console.log("fark", s, new Date(m.t).toISOString(), m, x); } } for (let i = 1; i < d.length; i++) if (d[i].t - d[i - 1].t !== 6e4) { fark++; console.log("eksik mum", s, new Date(d[i].t).toISOString()); } }
console.log(`durum: ${D.join(" → ")}\n${n} kapanmış mum karşılaştırıldı · ${fark} fark`); A.dur(); process.exit(fark ? 1 : 0);
