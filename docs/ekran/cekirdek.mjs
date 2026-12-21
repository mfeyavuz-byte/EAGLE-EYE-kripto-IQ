// Çekirdek Kasa ekranı (Kâğıt Kasa içinde ikinci görünüm) — yalnız simülasyon
import { S, bosKart, esc, fp, kiv, once, px, ry, satir, stat, usd } from "../app.mjs";
import { C } from "../core/cekirdek.mjs";
import { vadeliFiyat } from "../core/vadeli-defter.mjs";

const yz = (x, n = 1) => `${x < 0 ? "−" : ""}%${Math.abs(x * 100).toFixed(n).replace(".", ",")}`;
const YON = y => (y > 0 ? '<b class="C">Uzun</b>' : y < 0 ? '<b class="P">Kısa</b>' : "<b>Nakit</b>");
export const kasaSec = () => `<div class="seg" style="margin-top:12px">${[["", "Sinyal Kasası"], ["cek", "Çekirdek Kasa"]].map(([k, a]) => `<button data-kas="${k}" class="${(S.kas || "") === k ? "on" : ""}">${a}</button>`).join("")}</div>`;
export function pCekirdek() {
  const B = S.bot, D = B.cekirdek, serit = `<p class="kv">ℹ️ Kâğıt hesap, ölçüm amaçlıdır. BTC ve ETH trendi ile funding geliri yarı yarıya; kuralları kasa başlamadan sabitlendi.</p>`;
  if (!D?.t || !D.w) return serit + bosKart("Çekirdek kasa botun bir sonraki turunda başlar.");
  // Bot değerini canlı fiyata taşı; Bk: oynaklık hedefli B kasası
  const v = c => vadeliFiyat(B.vadeli || {}, c, px(c)), T = c => { const p = D.trend[c], x = v(c); return p?.q && x > 0 ? p.q * (x - D.son[c].v) : 0; }, canli = C.COIN.reduce((s, c) => s + T(c), 0), E = D.E + canli, g = E / C.BAS - 1, O = S.olcum?.cekirdek, Bk = B.cekirdekB?.w ? B.cekirdekB.E + C.COIN.reduce((s, c) => { const p = B.cekirdekB.trend[c], x = v(c); return s + (p?.q && x > 0 ? p.q * (x - B.cekirdekB.son[c].v) : 0); }, 0) : null, hf = Math.max(0, Math.floor((Date.now() - D.bas) / 6048e5));
  return `${serit}<div class="card"><div class="t"><span>Çekirdek kasa (sanal para)</span><span>${new Date(D.bas).toLocaleDateString("tr-TR")} başladı</span></div><div class="sp-px tn" style="margin:0">${usd(E)}</div><b>${ry(g)}</b>${D.egri.length > 2 ? `<div>${kiv(D.egri.map(x => x[1]), g >= 0 ? "#387744" : "#d54d4d")}</div>` : ""}</div>
<div class="stats">${stat("Trend", usd(D.kar.trend + canli))}${stat("Funding Geliri", usd(D.kar.fon))}${stat("Maliyet", usd(D.kar.mal))}</div>
<h2>Trend</h2><div class="card">${C.COIN.map(c => { const p = D.trend[c]; return satir(c, p?.yon ? `Vadeli, kaldıraçsız · ${once(p.t)}<br>Giriş ${fp(p.giris)} · tutar ${usd(Math.abs(p.q) * v(c))}` : "28 ve 90 günlük yön karışık", `${YON(p?.yon || 0)}${p?.yon ? `<br><small>${ry(p.yon * (v(c) / p.giris - 1))}</small>` : ""}`); }).join("")}</div>
<h2>Funding Geliri</h2><div class="card">${C.COIN.map(c => { const p = D.fon[c]; return satir(c, p?.q ? `Spot al + vadeli kısa<br>Tutar ${usd(p.q * px(c))} · ${once(p.t)}` : "Funding eksi ya da sıfır: beklemede", p?.yil != null ? `<b>${yz(p.yil)}</b><br><small class="kv">yıllık, son 7 gün</small>` : "—"); }).join("")}</div>
${Bk ? `<h2>A ve B Yarışı</h2><div class="card"><div class="stats" style="grid-template-columns:1fr 1fr">${stat("A: sabit pay", `${usd(E)} · ${ry(g)}`)}${stat("B: oynaklığa göre", `${usd(Bk)} · ${ry(Bk / C.BAS - 1)}`)}</div><p class="kv" style="margin-bottom:0">B aynı yönde gider, oynaklık yükselince payını küçültür. Şu anki trend payı: ${C.COIN.map(c => `${c} ${usd(Math.abs(B.cekirdekB.trend[c]?.q || 0) * v(c))}`).join(" · ")}.</p></div>` : ""}
<h2>Kurallar ve Sınav</h2><div class="card"><p style="margin:0"><b>Trend:</b> 28 ve 90 günlük getirinin ikisi de artıysa uzun, ikisi de eksiyse kısa, karışıksa nakit. Her gün 03:00'te bakılır.</p><p style="margin:8px 0 0"><b>Funding geliri:</b> son 7 günün funding toplamı artıysa spot alınır, aynı miktar vadelide satılır. Pazartesi yenilenir.</p><p style="margin:8px 0 0"><b>Sınav:</b> ${Math.min(hf, C.SINAV)} / ${C.SINAV} hafta. Dolmadan sonuç çıkarılmaz.</p>${O ? `<p class="kv">Geçmişte (test dönemi): yıllık ${yz(O.test.yil)}, en büyük düşüş ${yz(O.test.dd, 0)}. İki parça da geçmiş sonuca bakılarak seçildiği için bu kanıt sayılmaz.</p>` : ""}</div>
${D.olay.length ? `<h2>Son Değişiklikler</h2><div class="card">${D.olay.slice(0, 15).map(o => `<div class="hrow"><span><b>${esc(o.coin)}</b> ${o.ad === "trend" ? `trend ${YON(o.yon)}` : `funding geliri <b>${o.yon ? "açıldı" : "kapandı"}</b>`}</span><small class="kv">${once(o.t)}</small></div>`).join("")}</div>` : ""}`;
}
