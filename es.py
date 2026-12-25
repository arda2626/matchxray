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
    c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':390,'height':844},has_touch=True,is_mobile=True);g=c.new_page()
    g.goto('https://matchxray.app/');g.wait_for_timeout(35000);n=0
    for i in g.evaluate("[...MX.MZ.filter(m=>MX.lv(m)&&m.s==='fut'),...MX.MZ.filter(m=>MX.fin(m)&&m.s==='fut'&&MX.ssn(m)&&!MX.kod(m)).slice(0,6)].map(m=>[m.id,MX.ssn(m)])"):
        if not i[1]:continue
        m=json.loads(g.evaluate("async i=>JSON.stringify((await (await fetch('https://sportscore.com/api/widget/match/?sport=football&id='+i+'&src=matchxray.app')).json()).match||{})",i[1]))
        print('MAC',i,m.get('status'),m.get('coverage_mlive'),{k:(len(v) if isinstance(v,(list,dict)) else '') for k,v in m.items()} if n==0 else '')
        ol=[v for k,v in m.items() if k in('incidents','events','timeline')];print('MAC olay',json.dumps(ol)[:900])
        if m.get('coverage_mlive') and n<3:
            g.evaluate("i=>{document.body.innerHTML='<div style=\"background:#141821;padding:10px 0\"><iframe id=q style=\"width:100%;height:170px;border:0;filter:invert(.92) hue-rotate(180deg)\" src=\"https://sportscore.com/api/widget/tracker/?sport=football&id='+i+'&src=matchxray.app\"></iframe><iframe style=\"width:100%;height:170px;border:0\" src=\"https://sportscore.com/api/widget/tracker/?sport=football&id='+i+'&src=matchxray.app\"></iframe></div>'}",i[1]);g.wait_for_timeout(9000);d=base64.b64encode(g.screenshot(type='jpeg',quality=70,clip={'x':0,'y':0,'width':390,'height':380})).decode()
            for k in range(0,len(d),3000):print('MAC RES',n,d[k:k+3000])
            n+=1;g.goto('https://matchxray.app/');g.wait_for_timeout(6000)
        if n>2:break
