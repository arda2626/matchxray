import os,subprocess,sys
if not os.environ.get('MXV'):
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/python -m playwright install --with-deps webkit',shell=True,capture_output=True,text=True);print('MAC kur',r.returncode)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
import base64,urllib.request,json
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();d=p.devices['iPhone 11'];c=b.new_context(**d,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0;e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss():
        global n
        s=base64.b64encode(g.screenshot(type='jpeg',quality=45,scale='css')).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    g.goto('https://matchxray.app/');g.wait_for_timeout(15000);g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");g.wait_for_timeout(400);ss()
    L=json.loads(g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.skor(m)&&MX.skor(m).st==='in').map(m=>[m.id,m.s,MX.skor(m).s.join('-'),MX.skor(m).d,MX.skor(m).as?1:0,MX.ssn(m)&&!MX.kod(m)?1:0]))"));print('MAC',L)
    print('MAC nav',g.evaluate("(()=>{const r=document.getElementById('nav').getBoundingClientRect();return innerHeight-r.bottom})()"),'tasma',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
    sec=[next((x[0] for x in L if x[1]==s),None) for s in('vol','bas')]+['ri-TG30T']
    for i in dict.fromkeys(x for x in sec if x):
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(11000);print('MAC',i,g.evaluate("[document.getElementById('score').textContent,document.getElementById('kick').textContent,document.getElementById('asd').textContent.slice(0,200),document.getElementById('cnl').textContent.slice(0,120)]"));ss()
    for i in [x[0] for x in L if x[1]=='fut' and x[5]][:6]:
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(9000)
        if g.evaluate("!document.getElementById('shb').hidden"):
            g.evaluate("document.getElementById('shb').click()");T=[]
            for z in range(45):
                g.wait_for_timeout(1000);t=g.evaluate("(document.getElementById('sna_')?.innerText||'').replace(/\\n/g,' / ')")
                if t and (not T or T[-1]!=t):T.append(t)
            print('MAC saha',i,T);ss();break
    print('MAC hata',e);b.close()
