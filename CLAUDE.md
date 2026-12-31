# MatchXray: ajan kuralları

İki ana eksen: canlı tahmin mantığı ve modern arayüz. Her değişiklik bunların üzerine kurulur, birini düzeltirken öbürünü bozmaz.

## Canlı tahmin
Kod: `app.js` içinde `canliSecenek` (seçim), `window.CNTAH` (karta giden iki tahmin), `cizG`/`cizS` (açık canlı çizgi). `CNK` ve `cnPiy` eski kuraldır, kullanılmıyor.
- Adaylar modelden gelir, yüzdesi %35 ile %95 arasında olanlar yarışır. %72'ye en yakın olan ana tahmindir. Alternatif tahmin orta oranlıdır: denk oranı 1,70 ile 2,30 arası, ana tahminle çelişmez; yoksa yazılmaz (kullanıcı kuralı, 29 Aralık 2026). Bu kural kullanıcının tercihidir, eski eşiklere (%72, %85, %90) geri çevrilmez.
- Futbolda canlı istatistik (şut, isabet, korner ya da xG) yoksa tahmin gösterilmez. Zorlama tahmin yok.
- Gol yönü tektir (`golY`, `canliYon`; kullanıcı kuralı, 30 Aralık 2026): 3+ gol ihtimali %50 ve üstüyse gol altı, altındaysa 2,5+ gol üstü ve KG var önerilmez. Canlıda yönü tempo belirler (şut, isabet, gol).
- Çizgiler canlı skora ve kalan süreye göre kayar. Futbol dışında tablo ve "Canlıda en iyi seçenekler" aynı hesabı (`canliTop`) okur; yarısından az ihtimalli alt ya da üst önerilmez (31 Aralık 2026). Futbolda açık canlı çizgi varsa ve tazeyse toplam gol ve handikap yalnızca o çizgiden yazılır, yüzdeyi yine model hesaplar.
- Canlı listesi spor başlığı altında lig lig ayrılır, en bilinen ligler üstte (`app.js` `BLN`, `canliH`). Biten maçlar da aynı sırayla lig lig durur (`bitL`; kullanıcı isteği, 31 Aralık 2026).
- Oran ve bahis sitesi adı ekranda gösterilmez.
- Korner ve kart yalnızca canlı verisi olduğunda eklenir. Yüzde uydurulmaz.
- Ölçüm: `canliolc.mjs` görünen tahminleri `canli-kayit.json` dosyasına yazar, özeti `canli-ozet.json`. Bu iki dosya elle değiştirilmez.

## Arayüz
2027 tasarımı: renk, köşe ve boşluk yalnız `tema.css` değişkenlerinden (en son yüklenir). Kabuk, yan menü, İstatistikler, Ayarlar, Hakkında: `kabuk.js`. Çeviri: `dil.js` + `dil/*.json` (anahtar Türkçe metnin kendisi; yeni ekran metni `dil/kaynak.json` ve 7 dile eklenir, `node --test dil.test.mjs`).
Sistem Tahminleri `sistem-opt.mjs` (kupon.json OPT), Sistem Havuzu `sistem-havuzu.mjs` (kupon.json SYS), ortak analiz havuzu `analiz.mjs` (analiz.json).
Kod: `yeni.css` (`duzen.css`'ten sonra, `pc.css`'ten önce yüklenir), `index.html`, `secki.js`.
- Koyu tema, mobil öncelik, dokunma alanı en az 44 px.
- Kartlar kısa kalır: açıklama cümlesi ve tekrar eden bilgi eklenmez.
- Dolu rozet yalnızca yüksek yüzdede. Seçki camgöbeği, Yüksek ihtimal yeşil, Zor denemeler kehribar.
- Hareketler hafif olur, `prefers-reduced-motion` ayarına uyar.

## Maç öncesi ana tahmin
- Futbolda ana tahmin orta oranlı (`app.js` `ortaF`/`tekT`, `hesap.mjs` `ORTAF`/`tekSec`; ikisi aynı kalır): %58-%75, denk oran ortalaması 1,50 civarı, 1,5 gol üstü yok (kullanıcı kuralı, 30 Aralık 2026; 31 Aralık'tan başlayan maçlar). Eski maçların tahmini değişmez. Üst özet kutusu `kabuk.js` `anaB`.

## Seriler ve ajanlar
- **MERKEZİ KARAR MOTORU 3.0 (`karar.mjs`, testler `karar.test.mjs`; kullanıcı kararı, 30 Aralık 2026):** Günün seçkisi, Sistem Havuzu, Oran grupları ve Analiz (güvenli, orta, riskli) yalnız `karar.json` kaydından beslenir; hiçbiri kendi tahminini üretmez. `kupon.mjs`, `secki.mjs`, `sistem-havuzu.mjs` artık çalıştırılmaz (`havuz.mjs` yalnız ölçüm işlevleri için okunur). Futbol ve basketbol, maç başına tek karar. Ayarlar dosyanın başındaki `AYAR` içindedir (en az oran 1,40, seçki 1,50, EV en az %2,5) ve 28 Ocak 2027'ye kadar değişmez.
  - Oranı kaynakta olmayan market için seçim yazılmaz. Kota yok, sıfır seçim olabilir. Çelişki gerçek sonuç kümesine göre ölçülür (`uyumlu`): 2,5 üst ile 3,5 alt çelişki değildir. Futbolda iki takım 3 puandan yakınsa taraf seçilmez.
  - Geniş seçki (`genis`, `AYAR.genis`; kullanıcı kararı, 30 Aralık 2026): yalnız Günün seçkisi'nde, merkezi kararı olmayan maçlardan (`x:1`). Oran 1,50-2,50; en güçlü sonuç 1,30-1,50 ise o yazılır, yanına yüksek oranlı alternatif konur; 1,15-1,30 ise yalnız alternatif yazılır (hiçbir seçim 1,30 altında olamaz; kullanıcı kuralı, 31 Aralık 2026). Günde en çok 8. Beklenen değer eksiyse kartta eksi yazar. Diğer beş bölümün kuralları değişmez.
  - Tahminler'in üstündeki "Başlayan kuponlar" (`app.js` `dvmH`) Karne'nin Sistem ve Analiz bölümlerini açar.
  - Seriler, ana tahmin, Sistem Tahminleri ve AI alanı yalnız okunur; onlara ters karar alınmaz. Kararla aynı anda tutamayacak AI kartı Tahminler ekranında gizlenir (`aial.js`), kaydı değişmez.
  - Bu altı bölümde bahis oranı gösterilir (kullanıcı kararı), bahis sitesi adı gösterilmez.
  - `karar.json`, `denetci.json` (Performance Guardian, panel `/yonetim/`), `golge.json` (strateji laboratuvarı), `karar-oncesi.json` (geçiş arşivi) elle değiştirilmez. Gölge strateji canlıya yalnız kullanıcı onayıyla geçer.
  - Geri dönüş: `onceki-3.0` git etiketi ve `geri-al.mjs`. Yayın sonrası denetim `izle.mjs`.
- **Gölge kombine ve sistem** (`golge-kombine.mjs`, `golge-kombine.test.mjs`, `golge.yml`; kullanıcı kararı, 30 Aralık 2026): 2-3 maçlık kombine ve 2/3, 3/4, 4/5 sistem yalnız ölçülür. Kayıt ve `RAPOR.md` yalnız `golge` dalındadır; siteye, Telegram'a, `/yonetim/` sayfasına ve canlı kayıtlara girmez. `karar.json` yalnız okunur. Kurallar (`KURAL`) 28 Ocak 2027'ye kadar değişmez. Açılması ayrıca yönetici onayı ister. Az sonuçla başarı yazılmaz.
- **Son 10 dakika** (`baski.js`, `baski.test.mjs`; kullanıcı isteği, 30 Aralık 2026): maç özetinde Baskı grafiğinin altında, maç kartına konmaz. Tahmin yüzdesine girmez. Gizli ölçümü `baski-olcum.mjs` + `baski-olcum.yml`, kayıt yalnız `baski-olcum` dalında; siteye ve Telegram'a girmez, kuralı (`KURAL`) değişmez. Tahmine girmesi en az 200 maç ve kullanıcı onayı ister.
- **NBA kombinesi** (`nba.mjs`, `nba.test.mjs`, ekran `nba.js`; kullanıcı isteği, 30 Aralık 2026, dondurmanın istisnası): NBA gecesi başına en çok üç kupon: ana 2 maç, toplam oran 2,00-3,00; çok maçlı 3-5 maç, 2,00-3,40; yüksek 4-5 maç (azsa 3), toplam oran 4,00-7,00. Seçim başına %55-%75, uygun seçim yoksa boş. Aynı maç iki kuponda varsa market türü farklı olur, ters düşmez (kullanıcı kuralı). Marketler: maç sonucu, handikap, toplam sayı, takım sayısı; sonucu doğrulanamayan devre ve çeyrek girmez. Kaynakta oranı olmayan seçim "Yaklaşık oran" yazar. Kart satırı gün, canlı skor ve sonuç yazar, maça dokununca açılır (`nba.js` `hal`). Başlamış ve bitmiş kuponlar Karne'nin NBA sekmesindedir (`liste`; kullanıcı isteği, 31 Aralık 2026). Merkezi karara, serilere ve ana tahmine ters düşmez (`karar.mjs` de onu okur). Ayarlar `KUR`; kayıt `nba-kombine.json` elle değiştirilmez.
- Ana sayfadaki performans kutuları (`kabuk.js` `ozet`) dokununca Karne'de "Ana tahminler" listesini açar (`app.js` `kf==='ana'`, veri `anaL`; kutu ile liste aynı diziyi okur; kullanıcı isteği, 31 Aralık 2026). Karne'nin ilk sekmesi bu listedir; merkezi motorun tahminleri "Oran grupları", öncekiler "Eski kurallarla kurulan tahminler" başlığında kendi tutan ve tutmayan sayısıyla altta durur (`gunL`). Tutmayan tahmin gizlenmez, sayısı her zaman yazar.
- Sistem Havuzu kartında hazır sistemlerdeki özel türlerin adedi de yazar (`kabuk.js` `havuz`).
- Karne'de Analiz (`merkez-kayit.json`) ve Sistem (`kupon.json` OPT) kayıtları Karne'nin en üstündeki dört sekmede (Tahminler, Seçki, Sistem, Analiz; `.ksk`) durur (`app.js` `mkL`, `siL`), ana başarı yüzdesine katılmaz (kullanıcı isteği, 30 Aralık 2026).
- **1000 → 1M ve 2 oran, 10 gün (kullanıcı kararı, 31 Aralık 2026):** iki seriyi tamamen yapay zekâ yönetir; istatistik motoru bu seriler için seçim yapmaz. Kaynak `gizli` dalındaki kilitli yönetici kararları (`araclar/gizli.mjs` `yonet`: 1M tek maç, gerçek oran en az 1,40; 2 oran en çok 4 maç, toplam 2,00-2,35; birleşik yüzde en az %55; aynı maç iki seriye girmez). `aiseri.mjs` kararı `zincir.json` ve `onkat.json`'a yazar, sonucu işler, seçim yapmaz (test `aiseri.test.mjs`); puan oranla çarpılır. Bu iki dosya ve motorun biten serilerinin arşivi `motor-seri.json` elle değiştirilmez. Motorun serileri geri getirilmez, sitede gösterilmez.
- Kadın takımlarının adı ekranda " (K)" ile yazılır (`kadin.js`; kullanıcı isteği, 31 Aralık 2026). Veri dosyalarındaki adlar değişmez; kayıttan hazır ad okuyan yeni ekran `KADIN.duz` çağırır.
- Futbolda bütün yüzdeler ortak skor dağılımından okunur (`app.js` `oda`, `hesap.mjs` `ortak`; `tutarlilik.test.mjs`).
- Uzman ajanlar `ajan.mjs` + `uzman.mjs` (plan: `docs/ajan-plani.md`), panel `/yonetim/`. `ajan.json`, `ajan-gunluk.json` elle değiştirilmez. Yapay zekâ çağırmazlar.
- Haber notu yazıldıysa (`not.mjs`) aynı commit'ten önce `node ceviri.mjs --bekleyen` çalıştırılır; metin çıkarsa istenen dillere çevrilip `node ceviri.mjs /tmp/ceviri.json` ile yazılır (takım adları ve sayılar aynen), `ceviri.json` da eklenir.

- `merkez.json`, `merkez-kayit.json` `karar.mjs` tarafından yazılır (elle değiştirilmez); market geçmişte en az 200 kez ölçülmüş ve yazıldığı kadar tutmuş olmalı.
- Öğrenme `ogren.mjs` → `ogrenme.json`, `ogrenme-deney.json` (haftada bir); sürüm `model-surum.json`. Yeni yöntem canlıya yalnız: bağımsız sınamada iyileşme + en az 200 gölge sonucu + kullanıcı onayı ile, elle alınır. Geri dönüş: `aktif` alanı ve git geçmişi. Kayıtlar elle değiştirilmez.
- Analiz merkezi `merkez.js` (analiz.json, benzer.json). Seçimler başlama saatine göre sıralanır; Karne'de günler yeniden eskiye, gün içi saat sırasıyla. Dil sayfaları `dilsay.mjs`. Günlük rapor `api/rapor.js` + `rapor.mjs` (09.00 TR, servis zamanlayıcısı).
- **30 günlük dondurma (30 Aralık 2026 - 28 Ocak 2027):** yeni özellik, tasarım, menü, tahmin kuralı, adres değişikliği yok; yalnız site çökmesi, güvenlik, veri kaybı ya da kopan kaynak düzeltilir. Kullanıcı açıkça isterse kural kalkar.
- Deneysel AI alanı (kullanıcı onayı, 30 Aralık 2026; dondurmanın istisnası), yalnız futbol ve basketbol: `araclar/gizli.mjs`, `gizli.test.mjs`, sayfa `/ai/`. Günlük Claude görevi 5 maç seçip haber araştırır ve kilitler; `gizli.yml` (Gemini, ücretsiz) kalanlardan 10 maç; sonra istatistik açılır, karşılıklı denetim, birleşik tahmin ve üç yönetici (kombine en çok 3; 1.000 → 1M en az 1,40 gerçek oran; 2,00 oran 10 adım) Claude görevinde; iki seri sitenin ana serileridir. Kayıt yalnız `gizli` dalında; kilitli dosyanın üzerine yazılmaz, elle değiştirilmez. Yayındaki tahminlere karışmaz (iki seri hariç, `aiseri.mjs`); her kart "deneysel" yazar, üstünlük iddiası yok. AI ana tahmini ve kombine seçimleri orta riskli: %43-%67 (denk oran 1,50-2,30; `ORTA`), hiçbir AI seçiminin (tekli, kombine, seriler) ve NBA kombinesi seçiminin oranı 1,30 altında olamaz (kullanıcı kuralı, 31 Aralık 2026; bekleyen eski kayıtta düşük olan ekranda gösterilmez), düşük oranlı yazılmaz (kullanıcı kuralı, 30 Aralık 2026). Bütün seçenekler (gol, yarılar, takım golü, handikap, korner, kart, skor; basketbolda takım sayısı, ilk yarı, fark) `araclar/market.mjs` kataloğunda, kaynağın kendi sayılarından tek modelle hesaplanır; ihtimal ve sonuç aynı koşuldan okunur. Sonucu doğrulanamayan tür ana tahmin olamaz, serilere yalnız maç sonu türleri girer. İlk yarı, korner, kart sonuçları `ek-sonuc.json`. Tahminler'deki "AI tahminleri" bölümü `aial.js` (kullanıcı isteği). Kapatmak: `ayar.js` içindeki `ai:1` silinir. Yeni strateji en az 200 sonuç + kullanıcı onayı ister.
- Maç sohbeti: ekran `sohbet.js` + `sohbet.css`, sunucu `api/sohbet.js` (test `api-test/sohbet.mjs`, `sohbet-test.yml`). Yönetici yoksa kapalı kalır.

## Çalışma düzeni
- Görünüm ve mantık değişikliği yayından önce kullanıcıya gösterilir.
- Yayından önce `node kontrol.mjs` çalıştırılır, 390 px ekranda bakılır. Site taraması `saglik.py` (`saglik.yml`) günde birkaç kez siteyi gezer: maçtan maça geçiş, saat sırası, dillerde Türkçe kalan yazı, taşma. Kullanıcının bulduğu her hata için buraya bir kontrol eklenir.
- `yeni.css` veya `secki.js` değişince `index.html` içindeki `?v=` sayısı artırılır.
- `veri.js` ve diğer üretilen veriler elle değiştirilmez. Gizli anahtar hiçbir dosyaya yazılmaz.
