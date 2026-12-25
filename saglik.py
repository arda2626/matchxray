# Sitenin kendi kendini denetimi: gerçek sayfalar telefon (iPhone motoru) ve bilgisayarda gezilir. Hata varsa iş kırmızı olur ve ne olduğu yazılır. .github/workflows/saglik.yml çalıştırır
import json,sys,time,urllib.request
from playwright.sync_api import sync_playwright
U='https://matchxray.app/'
def oku(u,h={}):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0 matchxray-saglik',**h}),timeout=30) as r:return r.read().decode('utf8','replace')
        except Exception as x:son=x;time.sleep(8)
    raise son
def tur():
    H=[]
    # sayfalar ve veri
    for y in('','yaris/','maclar/bugun/','telegram-botu/','widget/kutu.html','karne/','puan-durumu/','istatistik/','sitemap.xml','zincir.json','net.json','kupon.json','gizlilik/'):
        try:
            if len(oku(U+y))<20:H.append('boş sayfa: '+y)
        except Exception as x:H.append(f'açılmadı: /{y} {x}')
    try:json.loads(oku('https://matchxray-api.ardarn26.workers.dev/sonuc',{'origin':U[:-1]}))
    except Exception as x:H.append(f'canlı servis cevap vermiyor: {x}')
    with sync_playwright() as p:
        for ad,mt,vw in(('telefon',p.webkit,{'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True}),('bilgisayar',p.chromium,{'viewport':{'width':1440,'height':900}})):
            b=mt.launch();g=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',**vw).new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
            try:
                g.goto(U,timeout=60000);g.wait_for_function('window.MX&&MX.MZ.length>50',timeout=40000);g.wait_for_timeout(12000)
                yas=g.evaluate('(Date.now()-new Date(VERI.at))/36e5')
                if yas>6:H.append(f'veri {yas:.1f} saatlik')
                def bak(n,s='document.body.innerText'):
                    t=g.evaluate(s)
                    if len(t)<60:H.append(f'{ad}: {n} boş')
                    if 'undefined' in t or 'NaN' in t or '[object' in t:H.append(f'{ad}: {n} bozuk yazı')
                    if g.evaluate('document.documentElement.scrollWidth')>vw['viewport']['width']+2:H.append(f'{ad}: {n} yana taşıyor')
                    while e:H.append(f'{ad}: {n} hata: {e.pop()}')
                bak('ana sayfa')
                for v in('kup','lig','zin','karne','tara'):
                    g.evaluate('v=>document.querySelector(`#nav [data-v=${v}]`).click()',v);g.wait_for_timeout(1800);bak(v)
                L=g.evaluate('''(()=>{const n=Date.now(),k=f=>MX.MZ.filter(f).sort(()=>Math.random()-.5);return[...k(m=>MX.lv(m)).slice(0,5),...k(m=>!m.az&&m.t>n&&m.t<n+2*864e5).slice(0,6),...k(m=>MX.fin(m)).slice(0,3)].map(m=>m.id)})()''')
                for i in L:
                    g.evaluate('i=>MX.ac(i)',i);g.wait_for_timeout(2500);bak('maç '+i)
                    for q in range(g.locator('#tb button').count()):
                        if g.evaluate("q=>{const b=document.querySelectorAll('#tb button')[q];if(!b||b.hidden||!b.offsetWidth)return false;b.click();return true}",q):g.wait_for_timeout(500);bak(f'maç {i} sekme {q}')
                    if g.locator('#shb').is_visible():g.evaluate("document.querySelector('#shb').click()");g.wait_for_timeout(1500);bak('canlı saha '+i);g.evaluate("document.querySelector('#usk').click()")
                print(ad,'gezilen maç',len(L))
            except Exception as x:H.append(f'{ad}: {str(x)[:200]}')
            b.close()
    return H
H=tur()
if H:print('ilk tur:',*H,sep='\n- ');time.sleep(90);H=[x for x in tur()]  # geçici ağ sorunu olabilir, bir kez daha bakılır
if H:
    for x in H:print('::error::'+x)
    sys.exit(1)
print('site sağlam')
