import os,subprocess,sys
if not os.environ.get('MXV'):
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/python -m playwright install --with-deps webkit',shell=True,capture_output=True,text=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
import base64,urllib.request,json,time
def al(u):
    t=time.time();s=urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev'+u,headers={'user-agent':'Mozilla/5.0'}),timeout=40).read();return json.loads(s),round(time.time()-t,2)
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**p.devices['iPhone 11'],timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0;e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    U=[];g.on('request',lambda r:U.append((time.time(),r.url)) if '/canli?' in r.url else None)
    def ss():
        global n
        s=base64.b64encode(g.screenshot(type='jpeg',quality=45,scale='css')).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    t=time.time();g.goto('https://matchxray.app/');g.wait_for_function("window.MX&&document.querySelectorAll('#tl button').length>20");print('MAC acilis',round(time.time()-t,1));g.wait_for_timeout(20000)
    L=json.loads(g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.lv(m)).map(m=>[m.id,m.s,MX.skor(m).s.join('-'),MX.skor(m).d,MX.skor(m).as?1:0]))"));S={}
    for x in L:S.setdefault(x[1],[]).append(x)
    print('MAC canli',{k:len(v) for k,v in S.items()});print('MAC',{k:v[:3] for k,v in S.items() if k not in('fut','ten')});print('MAC istek araligi',[round(U[i+1][0]-U[i][0],1) for i in range(len(U)-1)][:8],U[-1][1][-200:] if U else '')
    g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#nav [data-v=cn]').click()");g.wait_for_timeout(1500);ss()
    for s in('esp','kri','vol','fsl'):
        if S.get(s):
            i=S[s][0][0];g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(9000);print('MAC',i,g.evaluate("[document.getElementById('score').textContent,document.getElementById('kick').textContent,[...document.querySelectorAll('#ayr h3,#asd h3')].map(x=>x.textContent),document.getElementById('shb').hidden]"))
    for x in S.get('fut',[]):
        if x[4]:
            i=x[0];g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(9000)
            if g.evaluate("!document.getElementById('shb').hidden"):g.evaluate("document.getElementById('shb').click()");g.wait_for_timeout(6000);print('MAC',i,g.evaluate("[document.getElementById('snv')?.innerText,document.getElementById('xgu')?.innerText,JSON.stringify(XGH(MX.cur()))]"));ss();break
    print('MAC hata',e);b.close()
A=[]
for i in range(12):
    j,s=al('/canli?t=1');A.append((round((j['s']-j['z'])/1e3,1),s));time.sleep(2.5)
print('MAC yas/sure',A,'kullanim',j['n'],'hata',j['h'])
