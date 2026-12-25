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
    e=[]
    for n,(mt,ad) in enumerate(((p.webkit,'iPhone'),(p.webkit,'iPhone açık'))):
        b=mt.launch();c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':896},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
        g.goto('https://matchxray.app/');g.wait_for_timeout(35000);t=0
        for i in g.evaluate("MX.MZ.filter(m=>MX.lv(m)&&m.s==='fut'&&MX.ssn(m)).map(m=>m.id)")[:9]:
            g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(8000);k=g.locator('#grf svg').count();print('MAC grafik',ad,i,k)
            if not k:continue
            if n:g.click('#shb');g.wait_for_timeout(9000)
            d=base64.b64encode(g.screenshot(type='jpeg',quality=60)).decode()
            for q in range(0,len(d),3000):print('MAC RES',n,d[q:q+3000])
            break
        b.close()
    print('MAC hata',e)
