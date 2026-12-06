---
name: is-plani
description: kriptoIQ çok maddeli / büyük istekte İLK adım — maddelere böl, her maddeyi skill + dosyaya eşle, en az token ve hatasız sırayla bitir.
---
1. İsteği numaralı maddelere böl (kullanıcının kelimeleriyle); "devam", "eksiksiz" → önceki listeyi ISTEKLER.md'den tamamla.
2. Her madde → skill + dosya (proje-hafizasi haritası). Bağımsızları aynı turda, bağımlıları sırayla.
3. Token kuralları: dosyayı baştan okuma (grep -n → sed -n a,bp) · düzenleme betiği dosyaya yazılır (python, sayı tutmazsa yazmaz) · ölç → değiştir → test → tek commit.
4. Bitişte: her madde ✅/⚠️/⏳ tek satır; kullanıcıya bağlı adımlar (push, sır) ayrı.
