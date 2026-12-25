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
    for n,vw in enumerate(({'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True},{'viewport':{'width':1440,'height':844}})):
        c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',**vw);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
        g.goto('https://matchxray.app/');g.wait_for_timeout(35000)
        for i in g.evaluate("MX.MZ.filter(m=>MX.lv(m)&&m.s==='fut').map(m=>m.id)"):
            g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(6000);v=g.locator('#shb').is_visible();print('MAC',i,'düğme',v)
            if not v:continue
            g.click('#shb');g.wait_for_timeout(9000);d=base64.b64encode(g.screenshot(type='jpeg',quality=45,**({'clip':{'x':940,'y':0,'width':500,'height':844}} if n else {}))).decode()
            for k in range(0,len(d),3000):print('MAC RES',n,d[k:k+3000])
            print('MAC durum',g.evaluate('[document.querySelector("#ust").offsetHeight,document.documentElement.scrollWidth]'));break
    print('MAC hata',e)
