// Telegram komutları (yalnız TG_CHAT sohbetinden): /fiyat COIN · /sinyal · /karne · /kasa · /rejim · /alarm · /yardim
const f = p => (p == null ? "—" : +(+p).toPrecision(5)), y = v => `${v >= 0 ? "+" : "−"}%${Math.abs(v * 100).toFixed(1)}`;
export const YARDIM = "Komutlar: /fiyat BTC · /sinyal · /karne · /kasa · /rejim · /alarm · /yardim";
// x: { F (coin→fiyat), D (defter), rej, fng, kasa (değer), KASA_BAS, ad (kurulum adı), alarmlar (metin listesi), d24 (coin→24s değişim) }
export function cevap(metin, x) {
  const [k, a] = String(metin || "").trim().split(/\s+/), kom = k.toLowerCase().replace(/@.*/, ""), coin = (a || "").toUpperCase().replace(/USDT$/, "");
  if (kom === "/fiyat" || (kom.length > 2 && x.F.has(kom.slice(1).toUpperCase()))) { const c = coin || kom.slice(1).toUpperCase(); return x.F.has(c) ? `${c} ${f(x.F.get(c))}${x.d24?.[c] != null ? " · 24s " + y(x.d24[c]) : ""}` : `${c} bulunamadı (yalnız Binance spot USDT çiftleri).`; }
  if (kom === "/sinyal") { const L = x.D.acik.slice(-10).reverse(); return L.length ? "Açık sinyaller:\n" + L.map(s => `${s.kanit ? "✅" : "ℹ️"} ${s.coin} ${s.tf} · ${x.ad(s.kurulum)} · giriş ${f(s.giris)} · stop ${f(s.stop)} · hedef ${f(s.hedef)}`).join("\n") : "Şu an açık sinyal yok."; }
  if (kom === "/karne") { const L = Object.entries(x.D.karne).filter(([, v]) => v.n >= 3).sort((p, q) => q[1].net / q[1].n - p[1].net / p[1].n).slice(0, 8); return L.length ? "Canlı karne (ilk 8):\n" + L.map(([kk, v]) => { const [tf, ku] = kk.split("|"); return `${x.ad(ku)} ${tf}: ${v.n} işlem · %${((v.kaz / v.n) * 100).toFixed(0)} kazanan · ort ${y(v.net / v.n)}`; }).join("\n") : "Karne için henüz yeterli sonuç yok."; }
  if (kom === "/kasa") { const K = x.D.kasa; return `Kâğıt kasa $${x.kasa.toFixed(0)} (${y(x.kasa / x.KASA_BAS - 1)}) · nakit $${K.nakit.toFixed(0)}\n${K.poz.map(p => `${p.coin} ${p.tf} $${p.tutar.toFixed(0)}`).join(" · ") || "açık pozisyon yok"}`; }
  if (kom === "/rejim") return `${x.rej?.durum ?? "—"}${x.fng != null ? ` · korku-açgözlülük ${x.fng}` : ""}\n${x.rej?.not ?? ""}`;
  if (kom === "/alarm") return x.alarmlar.length ? "Bot alarmları:\n" + x.alarmlar.join("\n") : "Bot alarmı yok (depo değişkeni ALARMLAR).";
  if (kom === "/yardim" || kom === "/start" || kom === "/help") return YARDIM;
  return null;
}
