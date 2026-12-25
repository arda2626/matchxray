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
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True,text=True);print('MAC kurulum',r.returncode,r.stderr[-200:].replace(chr(10),' '),flush=True)
    os.environ['VENV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import time
import base64
with P() as p:
    e=[];b=p.webkit.launch();c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':1000},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(15000);g.evaluate("[...document.querySelectorAll('.gs [data-gn]')].find(b=>/Yarın/.test(b.textContent)).click()");g.wait_for_timeout(1500);print('MAC liste',g.locator('.nts button').count())
    g.locator('.nts button').first.click();g.wait_for_timeout(3000);print('MAC gerekçe',g.inner_text('#tk1').replace(chr(10),' ')[:400])
    d=base64.b64encode(g.screenshot(type='jpeg',quality=55)).decode()
    for q in range(0,len(d),3000):print('MAC RES',0,d[q:q+3000])
    for i in g.evaluate("MX.MZ.filter(m=>!m.az&&m.t>Date.now()).sort(()=>Math.random()-.5).slice(0,25).map(m=>m.id)"):
        g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(350);t=g.inner_text('#tk1')
        if 'undefined' in t or 'NaN' in t:print('MAC BOZUK',i)
    print('MAC hata',e)
