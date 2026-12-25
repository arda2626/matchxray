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

with P() as p:
    e=[];b=p.webkit.launch();c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':900},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def al(k):
        r=g.evaluate("""async k=>{const r=await fetch(k,{cache:'no-store'});return[r.status,await r.text()]}""",k);return r
    g.goto('https://matchxray.app/');g.wait_for_timeout(9000);g.locator('#sps button',has_text='Basket').first.click()
    s='';import time
    for i in range(50):
        g.wait_for_timeout(2500);r=g.evaluate("""()=>{const m=MX.MZ.find(m=>m.id==='nb-NYKSAS'),b=[...document.querySelectorAll("[data-m='nb-NYKSAS']")];return JSON.stringify([b.length,b.map(x=>x.offsetHeight>0),MX.lv(m),MX.fin(m),MX.skor(m)&&[MX.skor(m).st,MX.skor(m).d],document.querySelectorAll('#tl .m').length])}""")
        if r!=s:print('MAC liste',i,r);s=r
    print('MAC kart',g.evaluate("document.querySelector(`[data-m='nb-NYKSAS']`)?.innerText.replace(/\\n/g,' ')"))
    g.evaluate("MX.ac('nb-NYKSAS')");g.wait_for_timeout(5000);g.locator('#tb button',has_text='Kadro').click();g.wait_for_timeout(4000);print('MAC kadro',g.inner_text('#kad').replace(chr(10),' ')[:900])
    for u in('https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete?region=us&lang=en&contentorigin=espn&isqualified=false&page=1&limit=3&sort=offensive.avgPoints:desc','https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=401910190'):
        try:r=al(u);print('MAC kaynak',r[0],r[1][:1500])
        except Exception as x:print('MAC kaynak',str(x)[:150])
    print('MAC hata',e)
