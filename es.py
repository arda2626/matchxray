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
    e=[];b=p.webkit.launch();c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:300]))
    g.route('**/*.espn.com/**',lambda r:r.abort());n=[0]
    def res():
        d=base64.b64encode(g.screenshot(type='jpeg',quality=50)).decode()
        for q in range(0,len(d),3000):print('MAC RES',n[0],d[q:q+3000])
        n[0]+=1
    g.goto('https://matchxray.app/#m_nb-NYKSAS');g.wait_for_selector('#shb:visible',timeout=60000);g.wait_for_timeout(2000);g.click('#shb');son='';import time;t0=time.time()
    while time.time()-t0<75:
        x=g.evaluate("(document.querySelector('#cvy')?.textContent||'')+' | '+document.querySelector('#cvq2').innerText.replace(/\\n/g,' ')")
        if x!=son:
            son=x;print('MAC an',round(time.time()-t0),x)
            if n[0]<4 and x[0]!=' ':g.wait_for_timeout(500);res()
        g.wait_for_timeout(300)
    g.locator('#tb button',has_text='Kadro').click();g.wait_for_timeout(6000);g.evaluate("document.querySelector('.kdt').scrollIntoView({block:'center'})");res();print('MAC sahada',g.evaluate("[...document.querySelectorAll('.kdt tr')].filter(x=>x.querySelector('.tpo')).map(x=>x.querySelector('th').textContent)"))
    print('MAC hata',e)
