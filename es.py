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
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
with P() as p:
    e=[];b=p.webkit.launch();g=b.new_context(viewport={'width':414,'height':800},has_touch=True,is_mobile=True,user_agent=UA,timezone_id='Europe/Istanbul',locale='tr-TR').new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
    N="[Math.round(scrollY),Math.round(innerHeight-document.querySelector('#nav').getBoundingClientRect().bottom),document.scrollingElement.scrollTop,document.body.scrollHeight]"
    g.goto('https://matchxray.app/#zin');g.wait_for_timeout(9000)
    for v in('zin','tara','kup','lig','karne'):
        g.evaluate('v=>document.querySelector(`#nav [data-v=${v}]`).click()',v);g.wait_for_timeout(1800)
        for y in(500,1100,0,700):g.evaluate('y=>scrollTo(0,y)',y);g.wait_for_timeout(250);print('MAC',v,y,g.evaluate(N))
    g.evaluate("document.querySelector('#nav [data-v=zin]').click()");g.wait_for_timeout(1500);g.evaluate('scrollTo(0,500)');g.wait_for_timeout(1500);d=base64.b64encode(g.screenshot(type='jpeg',quality=50)).decode()
    for q in range(0,len(d),3000):print('MAC RES',0,d[q:q+3000])
    print('MAC hata',e)
