import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})
import os
if not os.environ.get('VENV'):
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True,text=True);print('MAC kurulum',r.returncode,r.stderr[-200:].replace(chr(10),' '),flush=True)
    os.environ['VENV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import time
with P() as p:
    b=p.chromium.launch(channel='chrome')
    for ad,vw in(('TELEFON',{'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True}),('PC',{'viewport':{'width':1440,'height':900}})):
        c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',**vw);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));kot={}
        g.on('response',lambda r:kot.__setitem__(r.url.split('?')[0][:70]+' '+str(r.status),1) if r.status>=400 else None)
        g.goto('https://matchxray.app/');g.wait_for_timeout(40000)
        print('MAC',ad,'pc düzeni',g.evaluate("document.documentElement.classList.contains('pc')"),'canlı',g.evaluate("JSON.stringify(MX.MZ.filter(MX.lv).reduce((a,m)=>(a[m.s]=(a[m.s]||0)+1,a),{}))"))
        for v in('kup','lig','zin','karne','tara'):
            g.evaluate("v=>document.querySelector(`#nav [data-v=${v}]`).click()",v);g.wait_for_timeout(1500);t=g.evaluate("document.body.innerText");print('MAC',ad,v,len(t),'taşma' if g.evaluate('document.documentElement.scrollWidth')>vw['viewport']['width'] else '','BOZUK' if 'undefined' in t or 'NaN' in t else '',e);e.clear()
        for i in g.evaluate("MX.MZ.filter(MX.lv).sort(()=>Math.random()-.5).slice(0,6).map(m=>m.id)"):
            g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(3500);r=[]
            for q in range(g.locator('#tb button').count()):
                a=g.evaluate("q=>{const b=document.querySelectorAll('#tb button')[q];if(!b||b.hidden||!b.offsetWidth)return'';b.click();return b.textContent}",q)
                if a:g.wait_for_timeout(1000);r.append((a,g.evaluate("document.querySelector('#mac').innerText.length")))
            print('MAC',ad,g.evaluate("i=>{const m=MX.MZ.find(m=>m.id===i);return MX.LG[m.lg]+' '+MX.T[m.h][0]+'-'+MX.T[m.a][0]}",i),r,e);e.clear()
        print('MAC',ad,'hatalı istek',list(kot)[:6]);c.close()
    g=b.new_page();g.goto('https://matchxray.app/widget/kutu.html');g.wait_for_timeout(2500);print('MAC kutu',g.locator('.m').count());g.goto('https://matchxray.app/telegram-botu/');print('MAC bot sayfası',g.title())
