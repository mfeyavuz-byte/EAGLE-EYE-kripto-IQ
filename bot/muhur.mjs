// 🔏 Sinyal mührü: her yeni sinyal zincirleme SHA-256 ile mühürlenir (h_n = sha256(h_{n-1} + "\n" + kayıt)).
// Satırlar ayrı "muhur" dalındaki muhur.txt'ye EKLENİR (zorla itilmez, git geçmişi tarih damgasıdır) → karne geriye dönük düzeltilemez.
// Doğrulama: node tools/muhur-dogrula.mjs muhur.txt
import { createHash } from "node:crypto";
export const SIFIR = "0".repeat(64);
export const kayitMetni = a => [a.coin, a.tf, a.kurulum, a.t0, a.giris, a.stop, a.hedef].join("|");
export const zincir = (onceki, metin) => createHash("sha256").update(onceki + "\n" + metin).digest("hex");
export function muhurle(P, a) {
  P.muhur ??= { son: SIFIR, n: 0, bek: [] }; P.muhur.bek ??= [];
  const m = kayitMetni(a), h = zincir(P.muhur.son, m); P.muhur.son = h; P.muhur.n++; a.m = h.slice(0, 16);
  P.muhur.bek.push(`${P.muhur.n} ${h} ${m}`); return h;
}
// muhur.txt satırlarını baştan doğrular → { tamam, n, hata }
export function dogrula(metin) {
  let son = SIFIR, n = 0; for (const s of String(metin).split("\n").filter(Boolean)) { const [k, h, ...r] = s.split(" "), m = r.join(" ");
    if (+k !== n + 1 || zincir(son, m) !== h) return { tamam: false, n, hata: s.slice(0, 80) }; son = h; n++; }
  return { tamam: true, n, son };
}
