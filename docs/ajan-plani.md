# MatchXray uzman ajan ağı: plan (30 Aralık 2026)

## Var olanlar ve nereye bağlandı
| Mevcut parça | Görevi | Ajan ağındaki yeri |
|---|---|---|
| `ihtimal.mjs`, `hesap.mjs` | Yüzdeleri hesaplar | Değişmez, ajanlar yalnız okur |
| `analiz.mjs` → `analiz.json` | Model, piyasa ve benzer eski maçları karşılaştırır; güven ve veri puanı | Uzmanların ortak veri havuzu |
| `zincir-not.json` + günlük Claude görevi | Haber araştırması | Haber ajanı (yapay zekâ kullanan tek parça) |
| `canliolc.mjs` | Canlı tahminleri kaydedip ölçer | Canlı ajan |
| `dil/*.json`, `dil.js` | Sabit metin çevirisi | Çeviri ajanı (`ceviri.mjs`) aynı sözlüğü kullanır |
| `sistem-opt.mjs`, `kupon.mjs` | Tahmin listeleri | Dokunulmaz |
| `aiseri.mjs` | Yapay zekânın yönettiği iki seri | Seçim yapmaz, yalnız işler |

## Yeni parçalar
- `ajan.mjs`: koordinatör. Hangi maçın hangi uzmana gideceğine karar verir, veri sürümü aynıysa önbellekten geçer, sonuçları birleştirir, çelişkide güveni düşürür.
- `uzman.mjs`: spor uzmanları (futbol, basketbol, Amerikan futbolu, hokey, voleybol, tenis, ortak uzman). Hepsi normal koddur, yapay zekâ çağırmaz. Yeni spor için tabloya bir satır eklenir.
- `ceviri.mjs`: yalnız yeni metin geldiğinde sıraya koyar; çevrilen metin `ceviri.json`'da saklanır, ikinci kez çevrilmez.
- `ajan.json` (maç başına sonuç) ve `ajan-gunluk.json` (çalışma kayıtları).
- `/yonetim/`: panel. Yalnız gerçek kayıtları gösterir.

## Akış
Maç öncesi: veri güncellemesi biter → `analiz.mjs` → `ajan.mjs` (yalnız verisi değişen maçlar) → `ajan.json`. Canlı: skor ve istatistik değişince hesap ziyaretçinin telefonunda yapılır, `canliolc.mjs` ölçer; maç bitince durur.

## Sınırlar
Ücretli yapay zekâ servisi yok. Yapay zekâ yalnız mevcut günlük görevde, maç haberi araştırması ve yeni not çevirisi için. Ajan hatası veri işini durdurmaz (`|| true`). Olmayan veri (kaleci, servis, zemin, tempo) "eksik" yazılır, uydurulmaz.
