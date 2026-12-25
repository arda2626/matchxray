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
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    kot={};g.on('response',lambda r:kot.__setitem__((r.url.split('/')[2],r.status),kot.get((r.url.split('/')[2],r.status),0)+1) if r.status>=400 else None)
    g.goto('https://matchxray.app/');g.wait_for_timeout(45000)
    print('MAC canlı',g.evaluate("JSON.stringify(MX.MZ.filter(MX.lv).reduce((a,m)=>(a[m.s]=(a[m.s]||0)+1,a),{}))"))
    print('MAC başlamış ama canlı/bitmiş değil',g.evaluate("JSON.stringify(MX.MZ.filter(m=>m.t<Date.now()-6e5&&m.t>Date.now()-864e5&&!MX.lv(m)&&!MX.fin(m)).reduce((a,m)=>{const k=m.s+' '+MX.LG[m.lg];a[k]=(a[k]||0)+1;return a},{}))"))
    ids=g.evaluate("(()=>{const o={};for(const m of MX.MZ)if(MX.lv(m)||MX.fin(m)&&m.t>Date.now()-864e5){const k=m.s+(MX.lv(m)?' canlı':' biten');(o[k]??=[]).push(m.id)}return Object.entries(o).flatMap(([k,l])=>l.sort(()=>Math.random()-.5).slice(0,4).map(i=>[k,i]))})()")
    for k,i in ids:
        g.evaluate("i=>MX.ac(i)",i);g.wait_for_timeout(3500);r=[]
        n=g.locator('#tb button').count()
        for q in range(n):
            ad=g.evaluate("q=>{const b=document.querySelectorAll('#tb button')[q];if(!b||b.hidden||!b.offsetWidth)return'';b.click();return b.textContent}",q)
            if not ad:continue
            g.wait_for_timeout(1300);r.append((ad,g.evaluate("document.querySelector('#mac').innerText.length")))
        w=g.evaluate('document.documentElement.scrollWidth')
        print('MAC',k,g.evaluate("i=>{const m=MX.MZ.find(m=>m.id===i);return MX.LG[m.lg]+' '+MX.T[m.h][0]+'-'+MX.T[m.a][0]}",i),r,'TAŞMA' if w>375 else '',e);e.clear()
    print('MAC kotu',kot)
