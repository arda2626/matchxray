# MatchXray

**Maç tahminleri, canlı skor ve istatistikler.** Her maçın ihtimalini istatistikle hesaplar, yüzdeyle ve açık karneyle gösterir.

**Site:** https://matchxray.app

- [Bugünkü maç tahminleri](https://matchxray.app/bugunku-mac-tahminleri/)
- [Bugünün en yüksek ihtimalli tahminleri](https://matchxray.app/tahmin/en-guvenli/)
- [Canlı skor](https://matchxray.app/canli-skor/)
- [Puan durumları](https://matchxray.app/puan-durumu/)
- [xRay ne biliyor? Açık karne](https://matchxray.app/karne/)
- [Nasıl hesaplanıyor?](https://matchxray.app/nasil-calisir/)
- [Telegram botu](https://matchxray.app/telegram-botu/) ve [günlük kanal](https://t.me/matchxray)
- [Ücretsiz maç widget'ı](https://matchxray.app/widget/) — maç programını başka sitelere eklemek için

## xRay nedir?

2024'ten beri oynanan maçlardan takım gücü çıkaran istatistik hesabı. Bilemediği maçlar da karnede durur. Üyelik yok, ücretsiz.

## Teknik notlar

- Çerçevesiz HTML ve JavaScript, GitHub Pages. Veri GitHub Actions ile yenilenir.
- `index.html`: uygulama. `site.mjs`: arama motoru sayfaları ve site haritası. `api/`: canlı skor ve bildirim servisi. `sw.js`: bildirim ve hızlı açılış.
- `veri.js` elle değil `node guncelle.mjs yeni.json` ile değişir. `paylas.mjs` günlük kanal gönderisidir; deneme: `node paylas.mjs --dene`.
- Gizli anahtarlar yalnızca GitHub Secrets ve Cloudflare içinde durur, hiçbir dosyaya yazılmaz.

18 yaş üstü içindir. İhtimaller istatistik tahminidir, kesin değildir ve bahis tavsiyesi değildir.
