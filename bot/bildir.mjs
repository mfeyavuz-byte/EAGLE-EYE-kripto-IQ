// Telegram — TG_TOKEN + TG_CHAT yoksa sessizce atlanır (kullanıcı ekler). Politika: kanıtlı sinyal anında · aynı coin 6 saatte 1 · gece (TR 00–08) yalnız kanıtlı · gerisi günlük özet
import { PUANLI, uzakMi } from "../docs/core/aday.mjs";
import { push, pushAcik } from "./push.mjs";
export const acik = () => !!(process.env.TG_TOKEN && process.env.TG_CHAT) || !!process.env.NTFY_TOPIC || pushAcik();
// ntfy (telefon uygulaması, hesap gerekmez): NTFY_TOPIC sırrı varsa oraya da gider
async function ntfy(m) { if (!process.env.NTFY_TOPIC) return; try { await fetch(`https://ntfy.sh/${encodeURIComponent(process.env.NTFY_TOPIC)}`, { method: "POST", body: m.slice(0, 3900), headers: { Title: "EAGLE EYE: kriptoIQ" }, signal: AbortSignal.timeout(12000) }); } catch { console.log("ntfy ulaşılamadı"); } }
export async function gonder(m, { url = "" } = {}) { if (!acik()) return false; await ntfy(m); if (pushAcik()) { const [b, ...g] = m.split("\n"); await push(g.length ? b : "EAGLE EYE: kriptoIQ", g.length ? g.join("\n") : b, url); } if (!process.env.TG_TOKEN || !process.env.TG_CHAT) return true; try { const r = await fetch(`https://api.telegram.org/bot${process.env.TG_TOKEN}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: process.env.TG_CHAT, text: m.slice(0, 3900), disable_web_page_preview: true }), signal: AbortSignal.timeout(12000) }); if (!r.ok) console.log("telegram", r.status); return r.ok; } catch (e) { console.log("telegram ulaşılamadı"); return false; } }
export const gece = t => new Date(t + 108e5).getUTCHours() < 8;
// saf: gönderilsin mi (son = coin → son bildirim zamanı)
// Puanı beklenen sinyal bildirimi en çok 3 dk tutulur; düşük puanlı ve kanıtsız sinyal telefona gitmez, sitede kalır
export const bildirHazir = (a, t, lig) => !lig || !PUANLI.includes(a.tf) || a.sec != null || t - a.t0 >= 18e4;
export const susar = a => !a.kanit && uzakMi(a);
export function gonderilir(a, son, t, bilgi = false) { if (!a.kanit && (!bilgi || a.tf === "15m" || a.tf === "1h" || gece(t))) return false; return !(t - (son[a.coin] || 0) < 216e5); }
const f = p => +p.toPrecision(5);
export const satir = (a, ad) => `${a.kanit ? "✅" : "ℹ️"} ${a.coin} ALIM · ${ad} (${a.tf}) · giriş ${f(a.giris)} · stop ${f(a.stop)} · hedef ${f(a.hedef)}`;
