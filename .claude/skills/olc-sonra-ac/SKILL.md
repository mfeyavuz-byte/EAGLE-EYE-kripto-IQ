---
name: olc-sonra-ac
description: kriptoIQ'da yeni sinyal/kural/strateji fikrini canlıya almadan önce walk-forward ölçüm kalıbı ("işe yarar mı", "backtest", "test et").
---
- Olay tanımı ÖNCEDEN sabit (eşik sonradan oynanmaz). Kronolojik %60 öğrenme / %40 test; GEÇER = test n ≥ 30, maliyet (Binance spot ~%0.1 + kayma) sonrası ortalama ≥ %0.5, kazanan ≥ %52, öğrenme dönemi de pozitif.
- Üç dönem kontrolü: her dönemde isabet, ortalama getiri, BTC'ye göre fazla getiri; üçü aynı yönde → canlı adayı, biri ters → "ℹ️ bilgi".
- Kripto 7/24: "gün" = UTC 00:00 kapanışı; hafta sonu da sayılır. Delist/ölü coinleri dışlama (hayatta kalma yanılgısı).
- Uygulama: motorun `backtest` fonksiyonu; sonuç karnesi etiketli ↔ etiketsiz. Canlıya alma kararı kullanıcının.
