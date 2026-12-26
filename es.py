import subprocess,os,time,json,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));j=0
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(m.s!=='fut'||!X.lv(m)||m.id[1]==='-')continue;n[m.lg]=(n[m.lg]||0)+1;if(n[m.lg]<2)o.push(m.id)}const k=o.filter(i=>/^(be|nl|pt|sc|en|ch|th|sa|gr)-|^[A-Z]/.test(i));return[...k,...o.filter(i=>!k.includes(i))].slice(0,18)})()")
    for i in L:
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(8500);g.evaluate("(()=>{const b=document.getElementById('shb');if(b&&!b.hidden)b.click()})()");g.wait_for_timeout(1500)
        T=g.evaluate("[[...document.querySelectorAll('#shn [data-o]')].map(x=>x.textContent),AYRB[MX.cur().id]?.sh?.length||0,CS.konum()]");s=''
        if 'Pozisyonlar' in T[0]:
            g.evaluate("document.querySelector('#shn [data-o=poz]').click()");g.wait_for_timeout(1800);s=g.evaluate("(document.getElementById('spy')?.innerText||'ESPN').replace(/\\n/g,' / ')")
            if j<2 and s!='ESPN':print('MAC SS_%d '%j+base64.b64encode(g.screenshot(type='jpeg',quality=65,scale='css')).decode(),flush=True);j+=1
            g.evaluate("document.querySelector('#shn [data-o=atak]').click()");g.wait_for_timeout(400)
        print('MAC',i,json.dumps(T,ensure_ascii=False),s,flush=True)
    print('MAC hata',set(e))
