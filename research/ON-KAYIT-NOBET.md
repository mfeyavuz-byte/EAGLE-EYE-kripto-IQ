# Ön Kayıt — Süzgeç Nöbeti (2026-12-21, ilk nöbetten önce yazıldı)
**Amaç:** süzgeç modeli elle ayarlanmadan yenilensin.
**Takvim:** her çeyreğin ilk ayının 5'i, GitHub Actions. Yeni aday, 8. turdaki özellik ve model ayarlarıyla, o güne kadarki bütün geçmişle eğitilir (`docs/veri/suzgec-aday.json`). Ayar aranmaz.
**Canlı yarış:** bot günlük ve 4 saatlik her sinyale iki modelle de puan yazar; ekranda yalnız asıl modelin puanı görünür.
**Karar (bir sonraki nöbet günü):** ayırma gücü = seçilmişlerin net ortalaması − kalanların net ortalaması. İki modelin de en az 40 ayrı günde seçilmişi varsa ve adayın gücü hem artı hem asıldan yüksekse aday asıl olur; yoksa asıl kalır. Asıl değişince Aday Ligi ve Puan Yarışı sıfırdan başlar.
Seçilen modelin kârlı olduğu anlamına gelmez; kanıt şartı Aday Ligi'ndedir.
