// Web Push (site kapalıyken telefona bildirim). Bağımlılıksız şifreleme: webpush.mjs (abd-bot'tan, RFC 8291 + 8292).
// Sırlar (kullanıcı ekler): VAPID_JWK = node tools/vapid.mjs çıktısı · PUSH_ABONE = sitede 🔔 sayfasındaki abonelik kod(lar)ı, boşluk/virgülle.
import { encrypt, vapidAuth, parseSubCode } from "./webpush.mjs";
export const vapid = () => { try { const v = JSON.parse(process.env.VAPID_JWK || ""); return v?.jwk?.d && v.pub ? v : null; } catch { return null; } };
export const aboneler = () => String(process.env.PUSH_ABONE || "").split(/[\s,]+/).filter(Boolean).map(parseSubCode).filter(Boolean);
export const pushAcik = () => !!vapid() && aboneler().length > 0;
export async function push(baslik, govde, url = "") {
  const V = vapid(), L = aboneler(); if (!V || !L.length) return [];
  const yuk = JSON.stringify({ title: String(baslik).slice(0, 100), body: String(govde).slice(0, 900), url, ts: Date.now() }), out = [];
  for (const s of L) { try { const r = await fetch(s.endpoint, { method: "POST", body: encrypt(yuk, s.keys.p256dh, s.keys.auth), signal: AbortSignal.timeout(15e3), headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high", Authorization: vapidAuth(s.endpoint, V) } }); out.push(r.status); } catch { out.push(0); } }
  if (!out.some(x => x >= 200 && x < 300)) console.log("push gönderilemedi:", out.join(" ")); return out;
}
