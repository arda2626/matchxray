import os,subprocess,sys
if not os.environ.get('MXV'):
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/python -m playwright install --with-deps webkit',shell=True,capture_output=True,text=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
import base64,urllib.request,json,time
def al(u):return json.loads(urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev'+u,headers={'user-agent':'Mozilla/5.0'}),timeout=40).read())
def oz(t):
    j=al('/canli?t=1');print('MAC',t,'kullanim',j['n'],'hata',j['h'],'yas',round((j['s']-j['z'])/1e3,1),'canli',len([1 for v in j['m'].values() if not v.get('e')]),'biten',len([1 for v in j['m'].values() if v.get('e')]),'tenis',len(j['t']));return j
j=oz('bas')
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**p.devices['iPhone 11'],timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0;e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss(full=False):
        global n
        s=base64.b64encode(g.screenshot(type='jpeg',quality=45,scale='css',full_page=full)).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    g.goto('https://matchxray.app/');g.wait_for_timeout(15000)
    L=json.loads(g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.lv(m)).map(m=>[m.id,m.s,MX.skor(m).s.join('-'),MX.skor(m).d,MX.skor(m).as?1:0]))"));print('MAC',len(L),[x for x in L if x[1]!='fut'][:14])
    print('MAC sonucsuz',g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.started(m)&&!MX.fin(m)&&Date.now()-m.t>4*36e5).map(m=>m.id))"))
    sec=[]
    for s in('vol','ten','bas'):sec+=[x[0] for x in L if x[1]==s and x[4]][:1]
    B_=json.loads(urllib.request.urlopen('https://matchxray.app/bildir.json').read())
    sec+=[m[0] for m in B_['M'] if m[1]=='en' and m[0] not in B_['R']][:1]+['au-WSWNEW']
    for i in sec:
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(13000);print('MAC',i,g.evaluate("[document.getElementById('kick').textContent,[...document.querySelectorAll('#ayr h3,#asd h3')].map(x=>x.textContent),document.getElementById('shb').hidden,document.documentElement.scrollWidth-innerWidth]"))
        if g.evaluate("!document.getElementById('shb').hidden") and i[:2]!='au':
            g.evaluate("document.getElementById('shb').click()");T=[]
            for z in range(40):
                g.wait_for_timeout(700);t=g.evaluate("(document.getElementById('syb')?.innerText||'').replace(/\\n/g,' / ')")
                if t and (not T or T[-1]!=t):T.append(t)
            print('MAC saha',i,T)
        ss(i[:2] in('au','en'))
    print('MAC hata',e);b.close()
oz('son')
