# Sitenin kendi kendini denetimi: gerçek sayfalar telefon (iPhone motoru) ve bilgisayarda gezilir. Hata varsa iş kırmızı olur ve ne olduğu yazılır. .github/workflows/saglik.yml çalıştırır
import json,re,sys,time,urllib.request
from playwright.sync_api import sync_playwright
U='https://matchxray.app/'
# basketbolda canlı saha, skor sütunu ve çeyrek toplamı aynı sayıyı yazmalı; yarım isabet "2/2 girdi" diye yazılmamalı (2 Ocak 2027)
SKOR="""(()=>{const m=MX.cur();if(m?.s!=='bas')return'';if(/\\d\\/\\d girdi/.test(document.querySelector('#cvy')?.textContent||''))return'serbest atış sırası isabet gibi yazıyor';const c=document.querySelector('#cvq2 strong')?.textContent.replace(/\\s/g,''),t=[...document.querySelectorAll('#asd tr')].slice(1);if(!/\\d/.test(c||'')||t.length<2)return'';const s=t.map(r=>+r.lastElementChild.textContent).join(':'),h=t.map(r=>[...r.querySelectorAll('td')].slice(0,-1).reduce((a,x)=>a+ +x.textContent,0)).join(':');return s!==c?`canlı saha ${c}, çeyrek tablosu ${s}`:h!==s&&Math.abs(h.split(':').reduce((a,x)=>a+ +x,0)-s.split(':').reduce((a,x)=>a+ +x,0))<13?`çeyrek toplamı ${h}, skor ${s}`:''})()"""
# canlı futbolda halkadaki "3+ gol" ile tablodaki 2,5 gol üstü, "iki takım da gol atar" ile karşılıklı gol aynı yüzdeyi yazmalı (2 Ocak 2027: %61 ve %42 yan yanaydı)
CELISKI="""(()=>{const m=MX.cur();if(!MX.lv(m)||MX.CN[m.id]?.st!=='in')return'';const y=e=>+(e?.textContent.match(/%(\\d+)/)||[])[1],r=[...document.querySelectorAll('#rings>div')],p=[...document.querySelectorAll('#mx-market-panel .pzc')],h=a=>y(r.find(e=>e.textContent.includes(a))?.querySelector('b')),t=a=>y(p.find(e=>e.textContent.includes(a))?.querySelectorAll('span')[1]);for(const[a,b]of[['3+ gol','2,5 gol'],['İki takım da gol atar','İki takım da gol atar']]){const u=h(a),v=t(b);if(u>=0&&v>=0&&Math.abs(u-v)>3)return`${a}: halkada %${u}, tabloda %${v}`}return document.querySelector('#ndr_')?.textContent.trim()?'canlı sayfada maç öncesi cümle duruyor':''})()"""
def oku(u,h={}):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0 matchxray-saglik',**h}),timeout=30) as r:return r.read().decode('utf8','replace')
        except Exception as x:son=x;time.sleep(8)
    raise son
def tur():
    H=[]
    # sayfalar ve veri
    for y in('','yaris/','maclar/bugun/','maclar/dun/','rss.xml','favicon.ico','sw.js','say.js','isabet/','tahmin/en-guvenli/','telegram-botu/','widget/kutu.html','karne/','puan-durumu/','istatistik/','sitemap.xml','zincir.json','net.json','kupon.json','gizlilik/'):
        try:
            if len(oku(U+y))<20:H.append('boş sayfa: '+y)
        except Exception as x:H.append(f'açılmadı: /{y} {x}')
    # maç nöbetçisi (nobet.mjs): saati geçmiş, sonucu dört saattir gelmeyen maç kalmamalı. On saati geçen hata sayılır
    try:
        tum=json.loads(oku(U+'nobet.json')).get('b',[])
        if len(tum)>20:H.append(f'sonuç bekleyen maç birikti: {len(tum)}')
        b=[x for x in tum if x[2] and time.time()-time.mktime(time.strptime(x[1],'%Y-%m-%dT%H:%MZ'))+time.timezone>36e3]
        # 24 saati geçen maçta site zaten "Sonuç yok" yazar: uyarı olarak kalır, taramayı sürekli kırmızı tutup yeni hataları gizlemez (2 Ocak 2027)
        ys=lambda x:time.time()-time.mktime(time.strptime(x[1],'%Y-%m-%dT%H:%MZ'))+time.timezone
        es=[x for x in b if ys(x)>864e2];b=[x for x in b if ys(x)<=864e2]
        if es:print('::warning::24 saattir sonucu gelmeyen maç: '+', '.join(x[0] for x in es[:12]))
        if b:H.append(f'sonucu gelmeyen maç: {", ".join(x[0]+" "+x[1] for x in b[:6])}')
    except Exception as x:H.append(f'maç nöbetçisi okunamadı: {x}')
    try:json.loads(oku('https://matchxray-api.ardarn26.workers.dev/sonuc',{'origin':U[:-1]}))
    except Exception as x:H.append(f'canlı servis cevap vermiyor: {x}')
    # günlük ücretsiz okuma/yazma hakkı: %80'i geçince uyarı yazılır, dolmadan haber olsun
    try:
        o=json.loads(oku('https://matchxray-api.ardarn26.workers.dev/olcum',{'origin':U[:-1]}));g=time.strftime('%Y-%m-%d',time.gmtime());L=[x for x in o.values() if x.get('gun')==g];ok=sum(x['gok'] for x in L);yz=sum(x['gyz'] for x in L);print(f'günlük hak: okuma %{ok/5e4:.0f}, yazma %{yz/1e3:.0f}')
        if ok>4e6 or yz>8e4:print(f'::warning::günlük ücretsiz hak azaldı: okuma %{ok/5e4:.0f}, yazma %{yz/1e3:.0f} (03.00te yenilenir)')
    except Exception as x:print('kullanım ölçülemedi:',x)
    with sync_playwright() as p:
        for ad,mt,vw in(('telefon',p.webkit,{'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True,'user_agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'}),('bilgisayar',p.chromium,{'viewport':{'width':1440,'height':900}})):
            b=mt.launch();g=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',**vw).new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
            try:
                g.goto(U,timeout=60000);g.wait_for_function('window.MX&&MX.MZ.length>50',timeout=40000);g.wait_for_timeout(12000)
                yas=g.evaluate('(Date.now()-new Date(VERI.at))/36e5')
                if yas>6:H.append(f'veri {yas:.1f} saatlik')
                def bak(n,s='document.body.innerText'):
                    t=g.evaluate(s)
                    if len(t)<60:H.append(f'{ad}: {n} boş')
                    if 'undefined' in t or 'NaN' in t or '[object' in t:H.append(f'{ad}: {n} bozuk yazı')
                    if g.evaluate('Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)')>vw['viewport']['width']+2:H.append(f'{ad}: {n} yana taşıyor')
                    while e:H.append(f'{ad}: {n} hata: {e.pop()}')
                bak('ana sayfa')
                if ad=='telefon':
                    # alt menü kaydırırken ekranın altında kalmalı
                    for y in(400,1500,0):
                        g.evaluate('y=>scrollTo(0,y)',y);g.wait_for_timeout(300);r=g.evaluate("[scrollY,innerHeight-document.querySelector('#nav').getBoundingClientRect().bottom,document.scrollingElement.scrollTop]")
                        if abs(r[0]-y)>5 or r[1]<0 or r[1]>60 or r[2]:H.append(f'telefon: alt menü yerinde değil {r}')
                for v in('ana','kup','cn','lig','zin','prof','karne','tara'):
                    g.evaluate('v=>(document.querySelector(`#nav [data-v=${v}]`)||document.querySelector(`#lgb[data-v=${v}]`)).click()',v);g.wait_for_timeout(1800);bak(v)
                L=g.evaluate('''(()=>{const n=Date.now(),k=f=>MX.MZ.filter(f).sort(()=>Math.random()-.5);return[...k(m=>MX.lv(m)).slice(0,5),...k(m=>!m.az&&m.t>n&&m.t<n+2*864e5).slice(0,6),...k(m=>MX.fin(m)).slice(0,3)].map(m=>m.id)})()''')
                for i in L:
                    g.evaluate('i=>MX.ac(i)',i);g.wait_for_timeout(2500);bak('maç '+i)
                    for q in range(g.locator('#tb button').count()):
                        if g.evaluate("q=>{const b=document.querySelectorAll('#tb button')[q];if(!b||b.hidden||!b.offsetWidth)return false;b.click();return true}",q):g.wait_for_timeout(500);bak(f'maç {i} sekme {q}')
                    if g.locator('#shb').is_visible():g.evaluate("document.querySelector('#shb').click()");g.wait_for_timeout(1500);bak('canlı saha '+i);d=g.evaluate(SKOR);d=d and (g.wait_for_timeout(1500),g.evaluate(SKOR))[1];d and H.append(f'{ad}: {i} {d}');g.evaluate("document.querySelector('#usk').click()")
                print(ad,'gezilen maç',len(L))
                if ad=='telefon':
                    # maçtan maça geçiş: başlamamış maçın sayfasında istatistik ve maç olayı bulunamaz (31 Aralık 2026: önceki maçınki asılı kalıyordu)
                    for i in g.evaluate("(()=>{const n=Date.now(),b=MX.MZ.filter(m=>m.t>n+36e5&&!m.az);return[...new Set(b.map(m=>m.s))].slice(0,5).map(s=>b.find(m=>m.s===s).id)})()"):
                        o=g.evaluate("(()=>{const m=MX.MZ.find(m=>MX.lv(m)&&m.s==='fut')||MX.MZ.find(m=>MX.fin(m)&&m.s==='fut'&&!m.az);if(m)MX.ac(m.id);return m?.id})()")
                        if not o:break
                        g.wait_for_timeout(2500);g.evaluate("MX.ac(MX.cur().id);window.KUTU?.(MX.cur(),[['Topa sahip olma','29','71','%']])");g.wait_for_timeout(1800);g.evaluate('i=>MX.ac(i)',i);g.wait_for_timeout(2500)
                        if g.evaluate("['ozi','ozg','ktt'].some(x=>document.getElementById(x)?.innerText.trim())"):H.append(f'telefon: {o} maçının istatistiği {i} sayfasında kaldı')
                    # sıralama: seçki ve oran grupları başlama saatine, biten maçlar bilinen lige göre
                    g.evaluate("document.querySelector('#nav [data-v=ana]').click()");g.wait_for_timeout(1500)
                    # 4.0 ana sayfası: bölümler dolu, aynı maç iki farklı tahminle yazılmaz
                    if g.locator('.v-ev>section').count()<4:H.append('telefon: ana sayfa bölümleri eksik')
                    if g.evaluate("(()=>{const M={};for(const e of document.querySelectorAll('.v-ev .v-t,.v-ev .v-vs')){const i=e.dataset.tid||e.dataset.m,a=e.querySelector('.t2 b,.v-vh span')?.textContent;if(M[i]&&M[i]!==a)return true;M[i]=a}return false})()"):H.append('telefon: ana sayfada aynı maça iki farklı tahmin yazıyor')
                    # canlı maç varken Canlı ekranı yenilenince sayfa boş kalmamalı (2 Ocak 2027: özet kutusu uygulama hazır olmadan çalışıp her şeyi durduruyordu)
                    g.evaluate("""()=>{const L=MX.MZ.filter(m=>+m.t<Date.now()&&Date.now()-m.t<3*36e5&&!MX.rz(m.id)).slice(0,8);addEventListener('pagehide',()=>localStorage.setItem('mxcanli',JSON.stringify(L.map(m=>[m.id,{st:'in',s:[0,0],d:'Canlı',min:30,an:Date.now(),z:Date.now(),p:m.p}]))));document.querySelector('#nav [data-v=cn]').click()}""");g.wait_for_timeout(1200);g.reload();g.wait_for_timeout(5000)
                    if not g.evaluate("!!window.MX&&document.querySelector('main').innerText.length>100"):H.append('telefon: Canlı ekranı yenilenince boş kalıyor')
                    # 2 Ocak 2027: çekişmeli kartta spor ve lig yazmalı; canlı maç sayfasında aynı bilgi iki farklı yüzdeyle yazmamalı
                    g.evaluate("document.querySelector('#nav [data-v=cn]').click()");g.wait_for_timeout(1500)
                    if g.evaluate("[...document.querySelectorAll('.f-cm')].some(e=>!e.querySelector('.l b')?.textContent.trim()||!e.querySelector('.l span')?.textContent.trim())"):H.append('telefon: çekişmeli maç kartında spor ya da lig yazmıyor')
                    if g.evaluate("[...document.querySelectorAll('.f-cm')].some(e=>[...e.querySelectorAll('small,.z span')].some(x=>{const n=x.textContent.match(/%(\\d+)/);return n&&+n[1]>85}))"):H.append('telefon: sonucu belli maç çekişmeli diye gösteriliyor')
                    for i in g.evaluate("MX.MZ.filter(m=>m.s==='fut'&&!m.az&&m.l&&MX.lv(m)&&MX.CN[m.id]?.min!=null).slice(0,4).map(m=>m.id)"):
                        g.evaluate('i=>MX.ac(i)',i);g.wait_for_timeout(2000)
                        k=g.evaluate(CELISKI)
                        if k:H.append(f'telefon: {i} {k}')
                    g.evaluate("document.querySelector('#nav [data-v=ana]').click()");g.wait_for_timeout(800)
                    # maç öncesi tahmin oynanırken skora göre değişmemeli (2 Ocak 2027: 0-1 olunca "iki takım da gol atar %76"ya dönüyordu)
                    k=g.evaluate("""()=>{const K=[];for(const m of MX.MZ.filter(m=>m.s==='fut'&&!m.az&&m.l&&m.t>Date.now()).slice(0,12)){const c=MX.CN[m.id],a=JSON.stringify(MX.tekT(m));for(const s of[[0,0],[0,1],[1,0]]){MX.CN[m.id]={st:'in',s,d:'18’',min:18,an:Date.now(),z:Date.now()};MX.ac(m.id);if(JSON.stringify(MX.tekT(m))!==a){K.push(m.id);break}}if(c)MX.CN[m.id]=c;else delete MX.CN[m.id]}return K}""")
                    if k:H.append(f'telefon: maç öncesi tahmin skora göre değişiyor {k[:4]}')
                    g.evaluate("document.querySelector('#nav [data-v=ana]').click()");g.wait_for_timeout(800)
                    # tahmin kartında spor dalı yazmalı (2 Ocak 2027)
                    if g.evaluate("[...document.querySelectorAll('.v-t')].some(e=>!e.querySelector('.t0 b')?.textContent.trim()||!e.querySelector('.t0 svg')?.innerHTML)"):H.append('telefon: tahmin kartında spor dalı yazmıyor')
                    if g.evaluate("/kupon/i.test(document.body.innerText)"):H.append('telefon: ekranda kupon sözü var')
                    # rakam hizası: dar "1" alt alta sayıları kaydırmamalı (2 Ocak 2027)
                    if g.evaluate("(()=>{const d=document.createElement('div');d.innerHTML='<div class=\"m\"><div class=\"tm\"><b>0</b></div><div class=\"tm\"><b>1</b></div></div>';document.querySelector('#tl').append(d);const[a,b]=[...d.querySelectorAll('b')].map(x=>x.getBoundingClientRect().width);d.remove();return Math.abs(a-b)>.5})()"):H.append('telefon: skor rakamları hizasız')
                    # fosforlu düğmede yazı koyu kalmalı (2 Ocak 2027)
                    g.evaluate("document.querySelector('#nav [data-v=kup]').click()");g.wait_for_timeout(1500)
                    if g.evaluate("[...document.querySelectorAll('.v-d [aria-pressed=true]')].some(e=>/25[0-9], 25[0-9], 25[0-9]/.test(getComputedStyle(e).color))"):H.append('telefon: seçili düğmede yazı okunmuyor')
                    for v in('tum','ai','kup','sis','sec'):g.evaluate('v=>document.querySelector(`.v-kat [data-vt=${v}]`)?.click()',v);g.wait_for_timeout(700);bak('Tahminler '+v)
                    g.evaluate("document.querySelector('.v-kat [data-vt=kup]').click()");g.wait_for_timeout(700)
                    # kombine satırları kartın içini baştan sona doldurmalı (1 Ocak 2027: AI kombinesinde daralıp ortalanmıştı)
                    if g.evaluate("[...document.querySelectorAll('.aikm')].some(a=>{const s=getComputedStyle(a),w=a.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);return w>0&&[...a.querySelectorAll('.nbr')].some(n=>n.offsetWidth<w-2)})"):H.append('telefon: kombine satırları kartı doldurmuyor')
                    g.evaluate("document.querySelector('.v-kat [data-vt=sec]').click()");g.wait_for_timeout(700)
                    for d in range(g.locator('[data-kd]').count()):
                        g.evaluate("d=>document.querySelectorAll('[data-kd]')[d].click()",d);g.wait_for_timeout(500)
                        for q in g.evaluate("[...[...document.querySelectorAll('.skz,.v-tb')].map(z=>[...z.querySelectorAll('[data-skc],[data-tid]')].map(x=>x.dataset.skc||x.dataset.tid)),[...document.querySelectorAll('.kgr [data-kc]')].map(x=>x.innerText.match(/\\d\\d:\\d\\d/)?.[0]||'')]"):
                            z=g.evaluate("q=>q.map(i=>+(MX.MZ.find(m=>m.id===i)?.t)||i)",q)
                            if z!=sorted(z):H.append(f'telefon: Tahminler {d}. günde saat sırası bozuk {q[:6]}')
                    # kadın takımı erkek takımıyla aynı adı taşımamalı; Karne sekmelerinin hepsi çizilmeli
                    k=g.evaluate("(()=>{const T=VERI.T,k=m=>/Kad[ıi]n/.test(VERI.LG[m.lg])&&m.s!=='ten',E=new Set(MX.MZ.filter(m=>!k(m)).flatMap(m=>[T[m.h][0],T[m.a][0]]));return MX.MZ.filter(k).filter(m=>E.has(T[m.h][0])).map(m=>T[m.h][0]).slice(0,3)})()")
                    if k:H.append(f'telefon: kadın takımı işaretsiz {k}')
                    g.evaluate("document.querySelector('#nav [data-v=karne]').click()");g.wait_for_timeout(1500)
                    for d in g.evaluate("[...document.querySelectorAll('.ksk [data-kf]')].map(x=>x.dataset.kf)"):
                        g.evaluate("k=>{document.querySelector(`.ksk [data-kf=${k}]`).click();document.querySelector('[data-kz=\"0\"]').click()}",d);g.wait_for_timeout(700);bak('karne '+d)
                        if not g.evaluate("k=>document.querySelector(`.ksk [data-kf=${k}]`)?.getAttribute('aria-pressed')==='true'",d):H.append(f'telefon: karne {d} sekmesi açılmıyor')
                        if not g.evaluate("!!document.querySelector('#duel .khl')&&document.querySelectorAll('#kfl [data-kh]').length===5"):H.append(f'telefon: karne {d} başarı halkası ya da süzgeç yok')
                        if g.evaluate("[...document.querySelectorAll('#klist .kst>em')].some(x=>{const a=x.getBoundingClientRect(),b=x.parentElement.getBoundingClientRect();return x.scrollWidth>x.clientWidth+1||a.right>b.right||a.left<b.left})"):H.append(f'telefon: karne {d} sonuç yazısı kutudan taşıyor')
                        # gün içinde en yeni maç üstte; devam edenler ayrı ve en üstte
                        if g.evaluate("""(()=>{const s=l=>l.some((x,i)=>i&&x>l[i-1]);return[...document.querySelectorAll('#klist .kgn_')].filter(k=>!/\\d+$/.test(k.querySelector('h3')?.innerText.trim())).some(k=>s([...k.querySelectorAll('.kst .kof span:first-child b')].map(x=>x.innerText).filter(x=>/^\\d\\d:\\d\\d$/.test(x))))})()"""):H.append(f'telefon: karne {d} saat sırası bozuk')
                        if g.evaluate("[...document.querySelectorAll('#klist .aikm .nbr')].some(x=>x.tagName!=='BUTTON'&&/Oynanıyor/.test(x.innerText))"):H.append(f'telefon: karne {d} kuponunda maç açılmıyor')
                        if d!='ben' and g.evaluate("[...document.querySelectorAll('#klist .kst.kt[data-m]')].some(x=>!x.nextElementSibling?.matches('.pkb_'))"):H.append(f'telefon: karne {d} tutan tahminde paylaş düğmesi yok')
                        if g.evaluate("[...document.querySelectorAll('#klist .aikm.tt_')].length>0&&!document.querySelector('#klist .aikm.tt_ .pkb_')"):H.append(f'telefon: karne {d} tutan listede paylaş düğmesi yok')
                        if len(g.evaluate("document.querySelector('#klist').innerText"))<20:H.append(f'telefon: karne {d} boş')
                    # kullanıcının bulduğu hatalar (2 Ocak 2027): yenilenince yer kaymaz, üst sekmeler başa dönmez; sistem satırı maçı açar; atak yazısı sahada görünür; başlamamış NBA kartında geçmiş sonuç yazmaz
                    g.evaluate("document.querySelector('.ksk [data-kf=si]')?.click()");g.wait_for_timeout(2500)
                    if g.evaluate("document.querySelectorAll('#klist .sys-legs li').length>0&&!document.querySelector('#klist .sysb[data-nbm]')"):H.append('telefon: karnede sistem maçına basılmıyor')
                    g.evaluate("()=>{/* liste başı ekranın üstünde kalsın: eklenen yazı okunan yerin üstüne düşmeli */scrollTo(0,document.getElementById('klist').getBoundingClientRect().top+scrollY+250);document.querySelector('.ksk').scrollLeft=70}");g.wait_for_timeout(2200)
                    k=g.evaluate("()=>{const e=[...document.querySelectorAll('#klist .sys-legs li')].find(e=>e.getBoundingClientRect().top>150);window.__ky=e;const t=e?.getBoundingClientRect().top;document.getElementById('klist').insertAdjacentHTML('afterbegin','<p class=\"dn_\" style=\"height:120px\">.</p>');const s=document.querySelector('.ksk');s.outerHTML=s.outerHTML;return e?t:null}");g.wait_for_timeout(400)
                    if k is not None and abs(g.evaluate("window.__ky.getBoundingClientRect().top")-k)>3:H.append('telefon: ekran yenilenince sayfa kayıyor')
                    if abs(g.evaluate("document.querySelector('.ksk').scrollLeft")-70)>3:H.append('telefon: karne sekmeleri yenilenince başa dönüyor')
                    g.evaluate("document.querySelector('.dn_')?.remove()")
                    if g.evaluate("()=>{const e=document.createElement('div');e.id='sna_';e.className='yn_';document.body.append(e);const d=getComputedStyle(e).display;e.remove();return d==='none'}"):H.append('canlı saha: atak yazısı gizli')
                    # karma kombine (kullanıcı isteği, 2 Ocak 2027): sekme yerinde, oran sınırları ve en az 1,30 korunur
                    if not g.evaluate("!!document.querySelector('.ksk [data-kf=krm]')"):H.append('telefon: karnede Kombine sekmesi yok')
                    for x in g.evaluate("""async()=>{try{const r=await fetch('/karma.json?'+Date.now());if(!r.ok)return['karma.json alınamadı'];const d=await r.json(),S={g:[2,3],o:[3,6],r:[6,15]};return Object.entries(d.G||{}).flatMap(([k,v])=>[...(v.o<S[v.tr][0]-.011||v.o>S[v.tr][1]+.011?[k+' oran sınır dışı '+v.o]:[]),...(v.L.some(x=>x.o<1.3)?[k+' 1,30 altı seçim']:[])])}catch(e){return['karma.json okunamadı']}}"""):H.append('karma kombine: '+x)
                    # çeviri: öbür dillerde Türkçe cümle kalmamalı
                    for d in('en','de','fr','es','pt','it','ar'):
                        g.evaluate('d=>DIL.sec(d,0)',d);g.wait_for_timeout(1500)
                        for v in('ana','kup','zin','prof','karne','ist'):
                            g.evaluate('v=>document.querySelector(`#nav [data-v=${v}]`)?.click()',v);g.wait_for_timeout(1200);bak(f'{d} {v}')
                            k=[x.strip()[:80] for x in g.evaluate('document.body.innerText').split('\n') if re.search(r'\b(saniye|tutarsa|tutmazsa|önde|berabere|yarıyı|sayısı|maçın|henüz|korner|tahminler|tuttu|tutmadı|beklenen|kazanır|yenilmez|üstü|altı|başladı|deplasmanda|maçında|göster)\b',x,re.I)]
                            if k:H.append(f'{d} {v}: Türkçe kaldı: {k[0]}')
                    # maç sayfaları da çevrilmeli: verisi az, dövüş ve tenis maçı (2 Ocak 2027: "Elimizde bu ligin geçmiş maçları yok" Türkçe kalıyordu)
                    for i in g.evaluate("(()=>{const n=Date.now(),b=f=>MX.MZ.find(m=>m.t>n&&f(m))?.id;return[b(m=>m.az&&m.s==='fut'),b(m=>m.s==='mma'),b(m=>m.s==='ten'&&!m.az)].filter(Boolean)})()"):
                        for d in('en','de'):
                            g.evaluate('d=>DIL.sec(d,0)',d);g.evaluate('i=>MX.ac(i)',i);g.wait_for_timeout(1500);k=[x.strip()[:80] for x in g.evaluate("document.querySelector('main').innerText").split('\n') if re.search(r'\b(yok|bu|için|maç|tahmin|ve|sonra|henüz|ortada|favori|başlangıcıdır)\b',x,re.I)]
                            if k:H.append(f'{d} maç {i}: Türkçe kaldı: {k[0]}')
                    g.evaluate("DIL.sec('tr',0)")
                    # öğrenme alanı: ayrı sayfa, aynı çeviri
                    g.goto(U+'ai/');g.wait_for_timeout(3000)
                    for d in('tr','en','ar'):
                        g.evaluate('d=>DIL.sec(d,0)',d);g.wait_for_timeout(1200)
                        for v in('bug','kom','kar','gec'):
                            g.evaluate('v=>document.querySelector(`[data-b=${v}]`).click()',v);g.wait_for_timeout(600);t=g.evaluate('document.body.innerText')
                            if g.evaluate('document.documentElement.scrollWidth')>391:H.append(f'ai {d} {v}: yana taşma')
                            k=[] if d=='tr' else [x.strip()[:80] for x in t.split('\n') if re.search(r'\b(tuttu|tutmadı|kazanır|kaybetmez|üstü|altı|yarı|sonuç|oran|seçenekler)\b',x,re.I)]
                            if k:H.append(f'ai {d} {v}: Türkçe kaldı: {k[0]}')
                    g.goto(U);g.wait_for_timeout(4000)
            except Exception as x:H.append(f'{ad}: {str(x)[:200]}')
            b.close()
    return H
H=tur()
if H:print('ilk tur:',*H,sep='\n- ');time.sleep(90);H=[x for x in tur()]  # geçici ağ sorunu olabilir, bir kez daha bakılır
if H:
    for x in H:print('::error::'+x)
    sys.exit(1)
print('site sağlam')
