// Telegram komutları (yalnız TG_CHAT sohbetinden): /fiyat · /sinyal · /karne · /kasa · /rejim · /alarm · /hesap · /otopsi · /brifing · /karar · /gunluk · /kiyas · /kayma · /mutabakat · /yardim
import { gunlukEkle, gunlukKarne, hesapKomut, kasaMutabakat, kasaRiskOzet, kaymaKarne, kiyasKomut, otopsiOzet } from "../docs/core/ek.mjs";

const f = p => (p == null ? "—" : +(+p).toPrecision(5)), y = v => `${v >= 0 ? "+" : "−"}%${Math.abs(v * 100).toFixed(1)}`;
export const YARDIM = "Komutlar: /fiyat BTC · /sinyal · /karne · /kasa · /rejim · /alarm · /hesap · /otopsi · /brifing · /karar · /gunluk · /kiyas SOL AVAX · /kayma · /mutabakat · /yardim";
// x: { F (coin→fiyat), D (defter), P? (panel), rej, fng, kasa (değer), KASA_BAS, ad (kurulum adı), alarmlar (metin listesi), d24 (coin→24s değişim), fund? }
export function cevap(metin, x) {
  const parcalar = String(metin || "").trim().split(/\s+/), [k, a] = parcalar, kom = k.toLowerCase().replace(/@.*/, ""), coin = (a || "").toUpperCase().replace(/USDT$/, "");
  if (kom === "/fiyat" || (kom.length > 2 && x.F.has(kom.slice(1).toUpperCase()))) { const c = coin || kom.slice(1).toUpperCase(); return x.F.has(c) ? `${c} ${f(x.F.get(c))}${x.d24?.[c] != null ? " · 24s " + y(x.d24[c]) : ""}` : `${c} bulunamadı (yalnız Binance spot USDT çiftleri).`; }
  if (kom === "/sinyal") { const L = x.D.acik.slice(-10).reverse(); return L.length ? "Açık sinyaller:\n" + L.map(s => `${s.kanit ? "✅" : "ℹ️"} ${s.coin} ${s.tf} · ${x.ad(s.kurulum)} · giriş ${f(s.giris)} · stop ${f(s.stop)} · hedef ${f(s.hedef)}`).join("\n") : "Şu an açık sinyal yok."; }
  if (kom === "/karne") { const L = Object.entries(x.D.karne).filter(([, v]) => v.n >= 3).sort((p, q) => q[1].net / q[1].n - p[1].net / p[1].n).slice(0, 8); return L.length ? "Canlı karne (ilk 8):\n" + L.map(([kk, v]) => { const [tf, ku] = kk.split("|"); return `${x.ad(ku)} ${tf}: ${v.n} işlem · %${((v.kaz / v.n) * 100).toFixed(0)} kazanan · ort ${y(v.net / v.n)}`; }).join("\n") : "Karne için henüz yeterli sonuç yok."; }
  if (kom === "/kasa") { const K = x.D.kasa, rk = kasaRiskOzet(x.D, c => x.F.get(c), x.D.kor).metin; return `Kâğıt kasa $${x.kasa.toFixed(0)} (${y(x.kasa / x.KASA_BAS - 1)}) · nakit $${K.nakit.toFixed(0)}\n${K.poz.map(p => `${p.coin} ${p.tf} $${p.tutar.toFixed(0)}`).join(" · ") || "açık pozisyon yok"}${rk ? "\n" + rk : ""}`; }
  if (kom === "/rejim") return `${x.rej?.durum ?? "—"}${x.fng != null ? ` · korku-açgözlülük ${x.fng}` : ""}\n${x.rej?.not ?? ""}`;
  if (kom === "/alarm") return x.alarmlar.length ? "Bot alarmları:\n" + x.alarmlar.join("\n") : "Bot alarmı yok (depo değişkeni ALARMLAR).";
  if (kom === "/hesap") return hesapKomut(parcalar.slice(1).join(" "), x.kasa);
  if (kom === "/otopsi") return otopsiOzet(x.D.kapali);
  if (kom === "/brifing") {
    const H = Object.entries(x.d24 || {}).sort((p, q) => q[1] - p[1]);
    const Fu = Object.entries(x.fund || {}).sort((p, q) => q[1] - p[1]);
    const depeg = (x.P?.depeg || []).map(d => d.metin).join(" · ");
    return [
      "☀️ Sabah Brifingi (kriptoIQ)",
      `🌐 Rejim: ${x.rej?.durum ?? "—"}${x.fng != null ? ` · Korku-Açgözlülük ${x.fng}` : ""}${x.d24?.BTC != null ? ` · BTC 24s ${y(x.d24.BTC)}` : ""}`,
      `💼 Kâğıt Kasa: $${x.kasa.toFixed(0)} (${y(x.kasa / x.KASA_BAS - 1)}) · açık sinyal ${x.D.acik.length} · pozisyon ${x.D.kasa.poz.length}`,
      kasaRiskOzet(x.D, c => x.F.get(c), x.D.kor).metin,
      H.length ? `📊 24s Uçlar: ↑ ${H[0][0]} ${y(H[0][1])} · ↓ ${H.at(-1)[0]} ${y(H.at(-1)[1])}` : "",
      Fu.length ? `⚖️ Funding: ↑ ${Fu[0][0]} %${(Fu[0][1] * 100).toFixed(3)} · ↓ ${Fu.at(-1)[0]} %${(Fu.at(-1)[1] * 100).toFixed(3)}` : "",
      depeg
    ].filter(Boolean).join("\n");
  }
  if (kom === "/karar") {
    const P = x.P || {};
    const cek = P.cekirdek?.E ? `$${Math.round(P.cekirdek.E)}` : "bekleniyor";
    const sp = P.spot?.E ? `$${Math.round(P.spot.E)}` : "bekleniyor";
    const arsN = P.arsN || 0;
    return [
      "🗓 Karar Özeti (kriptoIQ)",
      `• Çekirdek Kasa (BTC+ETH+Funding): ${cek}`,
      `• Spot Çekirdek Kasa (26 Hafta Sınav): ${sp}`,
      `• Veri Arşivi (60 Gün Hedefi): ${Math.floor(arsN / 24)} gün (${arsN} saat)`,
      `• Kapalı Sinyal: ${x.D.kapali.length} · Açık: ${x.D.acik.length}`
    ].join("\n");
  }
  if (kom === "/gunluk" || kom === "/günlük") {
    const P = x.P || (x.D._gunlukP ??= {});
    return /^ekle$/i.test(parcalar[1] || "") ? gunlukEkle(P, parcalar.slice(2).join(" ")) : gunlukKarne(P);
  }
  if (kom === "/kiyas" || kom === "/kıyas") {
    const c1 = (parcalar[1] || "").toUpperCase().replace(/USDT$/, ""), c2 = (parcalar[2] || "").toUpperCase().replace(/USDT$/, "");
    if (!c1 || !c2) return "Kullanım: /kiyas SOL AVAX";
    return kiyasKomut(c1, c2, x.mum?.(c1), x.mum?.(c2), x.d24 || {});
  }
  if (kom === "/kayma") return kaymaKarne(x.P);
  if (kom === "/mutabakat") {
    const m = kasaMutabakat(x.D, c => x.F.get(c));
    return m.ok ? `✅ Kasa mutabakatı tamam (fark ${m.fark >= 0 ? "+" : "−"}$${Math.abs(m.fark).toFixed(0)} · %${m.farkPct})` : m.metin;
  }
  if (kom === "/yardim" || kom === "/start" || kom === "/help") return YARDIM;
  return null;
}
