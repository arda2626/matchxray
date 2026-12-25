# MatchXray

Maç tahminleri, canlı skor ve istatistikler: https://matchxray.app

Telegram mini uygulaması ve günlük kanal paylaşımı.

- `index.html`: uygulama. `ayar.js`: bot ve kanal adı.
- `veri.js`: maçlar, puan durumları, sonuçlar. Elle değil `node guncelle.mjs yeni.json` ile değişir.
- `paylas.mjs`: her gün 10.23 ve 22.23'te en çok 3 tahmin listesi ve biten listelerin sonucunu gönderir. Deneme: `node paylas.mjs --dene`.
- Bot anahtarı yalnızca GitHub Secrets içinde `BOT_TOKEN` adıyla durur, hiçbir dosyaya yazılmaz.
- Kanala bahis sitesi, oran, para miktarı ya da "kesin" sözü yazılmaz.
