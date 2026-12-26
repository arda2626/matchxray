import os,subprocess
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/python -m playwright install --with-deps webkit',shell=True,capture_output=True,text=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
import base64,json
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**p.devices['iPhone 11'],timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0;e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss():
        global n
        s=base64.b64encode(g.screenshot(type='jpeg',quality=45,scale='css')).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    g.goto('https://matchxray.app/');g.wait_for_timeout(16000);L=json.loads(g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.lv(m)).map(m=>[m.id,m.s,MX.ssn(m)&&!MX.kod(m)?1:0,m.az?1:0,MX.skor(m).d]))"));S={}
    for x in L:S[x[1]]=S.get(x[1],0)+1
    print('MAC canli',S);k=0
    for x in sorted([x for x in L if x[1]=='fut' and x[2]],key=lambda x:x[3]):
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+x[0]);g.wait_for_timeout(8000)
        if g.evaluate("document.getElementById('shb').hidden"):continue
        g.evaluate("document.getElementById('shb').click()");T=[]
        for z in range(60):
            g.wait_for_timeout(800);t=g.evaluate("(document.getElementById('sna_')?.innerText||'').replace(/\\n/g,' / ')")
            if t and (not T or T[-1]!=t):T.append(t)
            if z==6 and k<2:ss()
        print('MAC saha',x,T);k+=1
        if k>2:break
    print('MAC hata',e);b.close()
