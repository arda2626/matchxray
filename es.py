import subprocess,os,time,base64,json
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();D={**p.devices['iPhone 11']};D['viewport']={'width':414,'height':1900};D['device_scale_factor']=1;c=b.new_context(**{**D,'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("(()=>{const X=MX,V=X.MZ.filter(m=>X.lv(m)),b=f=>V.find(f)?.id;return{en:b(m=>/^(en|be|nl|pt|sc|ch)$/.test(m.lg)),kucuk:b(m=>m.s==='fut'&&X.ssn(m)&&m.id[1]!=='-'&&!/^(en|be|sc|ch)$/.test(m.lg)),bas:b(m=>m.s==='bas'&&m.id[1]!=='-'),vol:b(m=>m.s==='vol'&&m.id[1]!=='-'),hok:b(m=>m.s==='hok'&&m.id[1]!=='-')}})()");print('MAC',L)
    for n,i in L.items():
        if not i:continue
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(13000)
        print('MAC',n,json.dumps(g.evaluate("[[...document.querySelectorAll('#mac h3')].filter(x=>x.offsetParent).map(x=>x.textContent),[...document.querySelectorAll('#tb button')].map(x=>x.textContent),document.getElementById('score').textContent,document.getElementById('kick').textContent,document.documentElement.scrollWidth]"),ensure_ascii=False),flush=True)
        if n in('en','bas','vol'):print('MAC SS_%s '%n+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode(),flush=True)
    print('MAC hata',e)
