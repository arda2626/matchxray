# MatchXray: ajan kuralları

İki ana eksen: canlı tahmin mantığı ve modern arayüz. Her değişiklik bunların üzerine kurulur, birini düzeltirken öbürünü bozmaz.

## Canlı tahmin
Kod: `index.html` içinde `CNK`, `cnPiy`, `window.CNTAH`.
- Çok eminse taraf yazılır: "kazanır" en az %85, "yenilmez" en az %90. Varsa yanına ikinci piyasa eklenir.
- Emin değilse alternatif piyasa: ilk yarı, gol alt/üst, karşılıklı gol, handikap, toplam sayı (en az %72).
- Yeterli güven yoksa tahmin gösterilmez. Zorlama tahmin yok, sürekli aynı kalıp yok.
- Handikap ve toplam sayı çizgisi her sporda canlı skora göre kayar, beklenen sonuca yakın kalır (basketbol 5, NFL 3,5 sayı, hokey 1, futbol 1,5 gol). Bahis sitelerinin canlıda açmayacağı çizgi yazılmaz.
- Korner ve kart yalnızca canlı verisi olduğunda eklenir. Yüzde uydurulmaz.

## Arayüz
2027 tasarımı: renk, köşe ve boşluk yalnız `tema.css` değişkenlerinden (en son yüklenir). Kabuk, yan menü, İstatistikler, Ayarlar, Hakkında: `kabuk.js`. Çeviri: `dil.js` + `dil/*.json` (anahtar Türkçe metnin kendisi; yeni ekran metni `dil/kaynak.json` ve 7 dile eklenir, `node --test dil.test.mjs`).
Sistem Tahminleri `sistem-opt.mjs` (kupon.json OPT), Sistem Havuzu `sistem-havuzu.mjs` (kupon.json SYS), ortak analiz havuzu `analiz.mjs` (analiz.json).
Kod: `yeni.css` (`duzen.css`'ten sonra, `pc.css`'ten önce yüklenir), `index.html`, `secki.js`.
- Koyu tema, mobil öncelik, dokunma alanı en az 44 px.
- Kartlar kısa kalır: açıklama cümlesi ve tekrar eden bilgi eklenmez.
- Dolu rozet yalnızca yüksek yüzdede. Seçki camgöbeği, Yüksek ihtimal yeşil, Zor denemeler kehribar.
- Hareketler hafif olur, `prefers-reduced-motion` ayarına uyar.

## Çalışma düzeni
- Görünüm ve mantık değişikliği yayından önce kullanıcıya gösterilir.
- Yayından önce `node kontrol.mjs` çalıştırılır, 390 px ekranda bakılır.
- `yeni.css` veya `secki.js` değişince `index.html` içindeki `?v=` sayısı artırılır.
- `veri.js` ve diğer üretilen veriler elle değiştirilmez. Gizli anahtar hiçbir dosyaya yazılmaz.
