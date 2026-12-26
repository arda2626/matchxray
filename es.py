import subprocess,os,json,time,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright pillow && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(9000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(!X.lv(m)&&!(X.started(m)&&!X.fin(m)&&Date.now()-m.t<7e6))continue;n[m.s]=(n[m.s]||0)+1;if(n[m.s]<=(m.s==='fut'?4:1))o.push([m.id,m.s])}return o})()");print('MAC canli',L,flush=True);j=0
    for i,s in L[:10]:
        g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(9000)
        if s=='fut':
            g.evaluate("(()=>{const b=document.getElementById('shb');if(b&&!b.hidden&&b.getAttribute('aria-expanded')!=='true')b.click()})()");g.wait_for_timeout(4000)
        print('MAC',i,s,g.evaluate("[document.querySelectorAll('#grf svg rect').length,document.querySelectorAll('.ktg').length,document.querySelectorAll('.ktc').length,[...document.querySelectorAll('.kts button')].map(x=>x.textContent).join('/'),[...document.querySelectorAll('.cvh h3')].filter(x=>x.offsetParent).slice(0,6).map(x=>x.textContent).join('|'),document.documentElement.scrollWidth]"),flush=True)
        if s=='fut' and j<2 and g.evaluate("!!document.querySelector('#grf svg')"):
            g.evaluate("scrollBy(0,document.getElementById('grf').getBoundingClientRect().top-130)");g.wait_for_timeout(700);print('MAC SS%d'%j,base64.b64encode(g.screenshot(type='jpeg',quality=60,scale='css')).decode(),flush=True);j+=1
    print('MAC hata',e)
