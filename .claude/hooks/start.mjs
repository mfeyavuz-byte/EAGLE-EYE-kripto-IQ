// SessionStart: tek satır durum (push bekleyen commit, site sürümü, bist-bot'ta daha yeni derleme var mı) — token tasarrufu.
import { execSync } from "node:child_process";
import { statSync, readFileSync } from "node:fs";
const R = process.env.CLAUDE_PROJECT_DIR || process.cwd(), sh = c => { try { return execSync(c, { cwd: R, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
const head = sh("git status -sb").split("\n")[0] || "git yok", v = (readFileSync(R + "/docs/sw.js", "utf8").match(/kriptoiq-v\d+/) || ["?"])[0];
let src = ""; try { if (statSync(process.env.HOME + "/Desktop/bist-bot/standalone-crypto/index.html").mtimeMs > statSync(R + "/docs/index.html").mtimeMs + 1000) src = " · ⚠️ bist-bot'ta daha yeni kripto derlemesi var → tools/esitle.sh"; } catch {}
console.log(`kriptoIQ: ${head} · site ${v}${src}`);
