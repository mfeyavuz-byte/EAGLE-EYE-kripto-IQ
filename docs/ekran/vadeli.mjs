// Kaldıraçlı kâğıt kasa ekranı (uzun + kısa) — yalnız simülasyon
import { S, TFAD, bosKart, esc, fp, kiv, once, px, ry, satir, stat, usd } from "../app.mjs";
import { botYok } from "./ana.mjs";
import { KURULUMLAR } from "../core/motor.mjs";
import { KISA, V } from "../core/vadeli.mjs";
import { anlik, degerV, riskPay } from "../core/vadeli-defter.mjs";

const AD = k => (KURULUMLAR[k] || KISA[k])?.ad || k, s1 = (x, n = 1) => x.toFixed(n).replace(".", ","), yz = (x, n = 1) => `%${s1(x * 100, n)}`;
const YON = y => `<b class="${y > 0 ? "C" : "P"}">${y > 0 ? "Uzun" : "Kısa"}</b>`;
export function pVadeli() {
  const B = S.bot; if (!B) return botYok(); const serit = `<p class="kv" style="margin-top:12px">ℹ️ Kâğıt hesap, ölçüm amaçlıdır. Gerçek emir yok; ölçümü geçmeyen kurulumlar sinyal sayılmaz.</p>`;
  const D = B.vadeli; if (!D) return serit + bosKart("Kaldıraçlı kasa botun bir sonraki turunda başlar.");
  const K = D.kasa, v = degerV(D, px), g = v / V.BAS - 1, P = K.poz.map(p => ({ ...p, a: anlik(p, px(p.coin)) })).sort((a, b) => b.a.kar - a.a.kar), top = f => P.reduce((s, p) => s + f(p), 0), nom = top(p => p.nom), tem = top(p => p.nom / p.L), fon = K.fon + top(p => -p.yon * p.nom * (D.acik.find(a => a.id === p.id)?.fon || 0));
  const kart = p => satir(p.coin, `${YON(p.yon)} ${s1(p.L)}x · ${AD(p.kurulum)} · ${TFAD[p.tf]}<br>Giriş ${fp(p.giris)} · stop ${fp(p.stop)}<br>Hedef ${fp(p.hedef)} · teminat ${usd(p.a.tem)}<br>Tasfiye ${fp(p.liq)}${p.a.uzak == null ? "" : ` (${yz(p.a.uzak)} uzakta)`}`, `${ry(p.a.kar / p.a.tem)}<br><small class="kv">${usd(p.a.kar)}</small>`);
  const kr = Object.entries(D.karne).map(([k, x]) => [...k.split("|"), x]).sort((a, b) => b[2].n - a[2].n), yonT = y => { const x = kr.filter(r => (KISA[r[1]] ? -1 : 1) === y).map(r => r[2]), n = x.reduce((s, r) => s + r.n, 0); return n ? `${s1(x.reduce((s, r) => s + r.R, 0) / n, 2)}R · ${n}` : "—"; };
  return `${serit}<div class="card"><div class="t"><span>Kaldıraçlı kasa (sanal para)</span><span>${new Date(D.bas).toLocaleDateString("tr-TR")} başladı</span></div><div class="sp-px tn" style="margin:0">${usd(v)}</div><b>${ry(g)}</b>${K.egri.length > 2 ? `<div>${kiv(K.egri.map(x => x[1]), g >= 0 ? "#387744" : "#d54d4d")}</div>` : ""}</div>
<div class="stats">${stat("Hesap Kaldıracı", `${s1(v > 0 ? nom / v : 0, 2)}x`)}${stat("Teminat", yz(v > 0 ? tem / v : 0, 0))}${stat("Funding", usd(fon))}</div><div class="stats">${stat("Kapanan", K.islem)}${stat("Tasfiye", K.tas)}${stat("Uzun · Kısa", `${P.filter(p => p.yon > 0).length} · ${P.filter(p => p.yon < 0).length}`)}</div>
<p class="kv">İşlem başına risk ${yz(riskPay(K), 2)}; kaldıraç stop mesafesinden türer (tavan ${V.TAVAN}x), tasfiye stoptan en az ${V.TAMPON} kat uzakta. Frenler: hesap ≤ ${V.HESAP}x · teminat ≤ ${yz(V.TEMINAT, 0)} · açık risk ≤ ${yz(V.TOPRISK, 0)} · gün −${yz(-V.GUN, 0)} · hafta −${yz(-V.HAFTA, 0)} · 8 saatlik funding ${yz(V.FUND, 2)} üstünde kalabalık yöne girilmez${K.seri >= 5 ? " · ⚠️ şu an yarım risk" : ""}.</p>
<h2>Açık Pozisyonlar</h2>${P.length ? `<div class="card">${P.map(kart).join("")}</div>` : bosKart("Açık pozisyon yok.")}
<h2>Kaldıraçlı Karne</h2><div class="stats">${stat("Uzun (ort. · işlem)", yonT(1))}${stat("Kısa (ort. · işlem)", yonT(-1))}</div>${kr.length ? `<div class="card">${kr.map(([tf, k, x]) => `<div class="hrow"><span><b>${AD(k)}</b> <span class="kv">${TFAD[tf]}</span><br><small class="kv">${x.n} işlem · kazanan ${yz(x.kaz / x.n, 0)}${x.tas ? ` · ${x.tas} tasfiye` : ""}</small></span><span style="text-align:right"><b>${ry(x.net / x.n)}</b><br><small class="kv">${s1(x.R / x.n, 2)}R</small></span></div>`).join("")}</div>` : bosKart("Henüz kapanan işlem yok.")}
<h2>Son Kapananlar</h2>${D.kapali.length ? `<div class="card">${D.kapali.slice(0, 25).map(k => `<a class="hrow" href="#/c/${esc(k.coin)}"><span><b>${esc(k.coin)}</b> ${YON(k.yon)} <span class="kv">${AD(k.kurulum)} · ${TFAD[k.tf]}</span><br><small class="kv">${k.neden === "tasfiye" ? "⚠️ tasfiye" : esc(k.neden)} · ${once(k.t1)}</small></span><span style="text-align:right"><b>${ry(k.net)}</b><br><small class="kv">${s1(k.R, 2)}R</small></span></a>`).join("")}</div>` : bosKart("Henüz kapanan işlem yok.")}`;
}
