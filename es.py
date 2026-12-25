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
    e=[];b=p.webkit.launch()
    for n,w in enumerate((414,1440)):
        c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':w,'height':1500});g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
        g.goto('https://matchxray.app/');g.wait_for_timeout(15000);g.evaluate("document.querySelector('#nav [data-v=zin]').click()");g.wait_for_timeout(3000);g.evaluate("document.querySelector('.rsk summary').click()");g.wait_for_timeout(2500)
        print('MAC durum',g.evaluate("[document.querySelector('.rsk details').open,document.documentElement.scrollWidth,!!document.querySelector('.kr_'),document.querySelectorAll('.hu div').length]"))
        d=base64.b64encode(g.screenshot(type='jpeg',quality=55)).decode()
        for q in range(0,len(d),3000):print('MAC RES',n,d[q:q+3000])
    print('MAC hata',e)
