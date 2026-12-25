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
    for n,kapa in enumerate((1,)):
        c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':2300},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:300]))
        if kapa:g.route('**/*.espn.com/**',lambda r:r.abort())
        g.goto('https://matchxray.app/#m_nb-NYKSAS');g.wait_for_timeout(22000);print('MAC üst',g.inner_text('#score').replace(chr(10),' '),g.inner_text('#kick').replace(chr(10),' '),'saha',g.locator('#shb').is_visible(),'bölümler',g.evaluate("[...document.querySelectorAll('[data-t=ozet] h3')].filter(x=>x.offsetHeight).map(x=>x.innerText)"))
        def res(i):
            d=base64.b64encode(g.screenshot(type='jpeg',quality=50)).decode()
            for q in range(0,len(d),3000):print('MAC RES',i,d[q:q+3000])
        res(0);g.locator('#tb button',has_text='Tahminler').click();g.wait_for_timeout(2500);print('MAC tahminler',g.evaluate("[...document.querySelectorAll('[data-t=olas] h3')].filter(x=>x.offsetHeight).map(x=>x.innerText)"),g.evaluate("[document.querySelector('#mt').hidden,document.querySelector('#mt').children.length,document.querySelector('#mk').innerHTML.length]"));res(1)
        g.locator('#tb button',has_text='Kadro').click();g.wait_for_timeout(5000);print('MAC kadro',g.inner_text('#kad').replace(chr(10),' ')[:200]);res(2)
    print('MAC hata',e)
