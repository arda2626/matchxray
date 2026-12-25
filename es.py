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
    e=[];b=p.webkit.launch();c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':900},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
    n=0
    def res():
        global n
        d=base64.b64encode(g.screenshot(type='jpeg',quality=55)).decode()
        for q in range(0,len(d),3000):print('MAC RES',n,d[q:q+3000])
        n+=1
    g.goto('https://matchxray.app/');g.wait_for_timeout(14000)
    T="i=>[...document.querySelectorAll(`[data-m='${i}']`)].map(x=>x.innerText.replace(/\\n/g,' ').slice(0,120))"
    print('MAC liste',g.evaluate(T,'nb-NYKSAS'));g.evaluate("document.querySelector('.gs .cc')?.click()");g.wait_for_timeout(1500);print('MAC canlı',g.evaluate(T,'nb-NYKSAS'));res()
    for v in('kup','zin','karne'):
        g.evaluate('v=>document.querySelector(`#nav [data-v=${v}]`).click()',v);g.wait_for_timeout(3500);t=g.inner_text('body').replace(chr(10),' ');i=t.find('Knicks');print('MAC',v,t[max(0,i-160):i+220])
    res()
    B=json.loads(g.evaluate("""async()=>{const j=await(await fetch('https://sportscore.com/api/v1/fixtures/?sport=basketball&date='+new Date().toISOString().slice(0,10)+'&limit=500&src=matchxray.app')).json();return JSON.stringify((j.matches||[]).filter(m=>m.status==='live').map(m=>[m.home,m.away,m.status_text,m.url,m.coverage_mlive,m.competition]))}"""))
    print('MAC canlı bas',len(B),B[:14])
    for m in B[:7]:
        s=m[3].strip('/').split('/')[-1];d=json.loads(g.evaluate("async s=>JSON.stringify((await(await fetch('https://sportscore.com/api/widget/match/?sport=basketball&slug='+s+'&src=matchxray.app')).json()).match||{})",s));print('MAC d',s,d.get('coverage_mlive'),d.get('id'),d.get('status_text'))
        if d.get('coverage_mlive') and n<5:
            g.set_content(f"<body style='margin:0;background:#111'><iframe style='width:414px;height:420px;border:0' src='https://sportscore.com/api/widget/tracker/?sport=basketball&id={d['id']}&src=matchxray.app'></iframe>") if 0 else g.evaluate("u=>{document.body.innerHTML=`<iframe style='width:414px;height:440px;border:0' src='${u}'></iframe>`}",f"https://sportscore.com/api/widget/tracker/?sport=basketball&id={d['id']}&src=matchxray.app");g.wait_for_timeout(9000);res()
    print('MAC hata',e)
