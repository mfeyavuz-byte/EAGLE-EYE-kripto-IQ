---
name: kardes-esitle
description: kriptoIQ ↔ bist-bot ↔ abd-bot özellik/kural taşıma — "BIST'teki gibi", "ABD'deki gibi", bist-bot'tan güncelle (es).
---
- Uygulama derlemesi: `tools/esitle.sh` → bist-bot `standalone-crypto/` → `docs/` (simgeler kilitli, sw.js CACHE yayinla'da artar).
- Kural/skill eşdeğerleri: abd-bot `.claude/skills/*` (sifir-toplam, olc-sonra-ac, kod-inceleme, oneri) ve `bot/video.mjs` (trade motoru eğitimi); bist-bot `CLAUDE.md`, `ONERILER.md`.
- Taşırken: ABD/BIST'e özgü (opsiyon, seans saatleri, KAP) kripto karşılığına çevrilir (7/24, funding, BTC rejimi).
