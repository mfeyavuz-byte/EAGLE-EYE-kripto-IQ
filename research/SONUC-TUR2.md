# 2. Tur Sonucu — Portföy Kuralları (ön kayıt: ON-KAYIT-TUR2.md · tablo: docs/veri/olcum.json → tur2)
**Karar: 11 kuralın hiçbiri geçmedi.** Test dönemi 2023-05-20 → 2026-12-20.

| Kural | Test yıllık | Sharpe | En derin düşüş | p |
|---|---|---|---|---|
| BTC al-tut (taban) | +%17 | 0,57 | −%65 | — |
| Evren eşit ağırlık (taban) | −%49 | −0,56 | −%96 | — |
| BTC kademeli trend | +%24 | 0,84 | −%29 | 0,26 |
| BTC > SMA200 | +%25 | 0,79 | −%32 | 0,30 |
| Momentum / RS (6 çeşit) | −%33 → −%74 | < 0 | −%92 → −%100 | ≥ 0,95 |
| Düşük funding 10 | −%60 | −1,09 | −%97 | 1,00 |

- **BTC trend filtreleri** sınırların hepsini geçti (Sharpe, düşüş, üç dönem), tek eksik istatistik: p 0,26–0,30, BH %10 eşiğinin uzağında. Sonuç: düşüşü yarıya indiriyor ama üstünlüğü şansla ayırt edilemiyor → ℹ️ bilgi. Sitede rejim kartında "BTC trend payı" olarak gösterilir.
- **Altcoin evreni** bu dönemde çöktü: eşit ağırlık −%49/yıl. Momentum ve RS bunu daha da kötüleştirdi; pompalananı kovalamak test döneminde en kötü kural oldu. BTC filtresi kaybı azaltıyor ama kurtarmıyor.
- **Funding:** yüksek funding'i elemek momentumu düzeltmedi; en düşük funding'i almak da kaybettirdi.
- Veri düzeltmesi: token takasları (boşluktan sonra 1000:1) ayrı coin sayıldı; ilk koşuyla sonuç neredeyse aynı (ilk koşuda MOM30F öğrenme Sharpe'ı 0,67, düzeltmeyle 0,73).
- 1. tur notu: tek tek işlem ölçümünde aynı takaslar birkaç işlemi −%100 gösterebilir; 25 bin+ işlemde ortalamaya etkisi < %0,01.

## Hisse Tokenları Olmadan Yeniden Koşu (2026-12-21)
Tokenlaştırılmış hisseler evrenden çıkarıldı. 0 / 11 geçti, hiçbir kuralın işareti değişmedi. En büyük fark yılda 0,46 puan (MOM90: −%66,13 → −%65,67); eşit ağırlıklı evren −%49,71 → −%49,87. **Karar değişmedi.**
