// Mühür zincirini doğrular: git fetch origin muhur && git show origin/muhur:muhur.txt > m.txt && node tools/muhur-dogrula.mjs m.txt
import { readFileSync } from "node:fs";
import { dogrula } from "../bot/muhur.mjs";
const r = dogrula(readFileSync(process.argv[2] || "muhur.txt", "utf8"));
console.log(r.tamam ? `✅ zincir sağlam · ${r.n} sinyal · son ${r.son.slice(0, 16)}` : `❌ zincir bozuk · ${r.n}. satırdan sonra: ${r.hata}`); process.exit(r.tamam ? 0 : 1);
