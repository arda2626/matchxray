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
import base64
with P() as p:
    b=p.chromium.launch(channel='chrome');e=[]
    c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1.5);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def res(n,**k):
        d=base64.b64encode(g.screenshot(type='jpeg',quality=65,**k)).decode()
        for q in range(0,len(d),3000):print('MAC RES',n,d[q:q+3000])
    g.goto('https://matchxray.app/');g.wait_for_timeout(35000)
    for i in g.evaluate("MX.MZ.filter(m=>MX.lv(m)&&m.s==='fut'&&MX.ssn(m)).map(m=>m.id)")[:8]:
        g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(9000)
        if g.locator('.grc').count():res(0);print('MAC grafik',i);break
    g.goto('https://matchxray.app/#zin');g.wait_for_timeout(4000);g.evaluate("document.querySelector('#nav [data-v=zin]').click()");g.wait_for_timeout(2500);g.click('[data-zk]');g.wait_for_timeout(3500);res(1);print('MAC kart',g.locator('#hkd').is_visible());print('MAC hata',e)
