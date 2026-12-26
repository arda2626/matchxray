import subprocess,os,time,json,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();D={**p.devices['iPhone 11']};D['viewport']={'width':414,'height':1700};D['device_scale_factor']=1;c=b.new_context(**{**D,'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));j=0
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("MX.MZ.filter(m=>m.lg==='en'&&MX.started(m)&&Date.now()-m.t<36e5*3).map(m=>m.id)");print('MAC',L)
    for i in L[:8]:
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(11000)
        A=g.evaluate("[document.getElementById('hn').textContent,document.getElementById('score').textContent,document.getElementById('an').textContent,document.getElementById('kick').textContent,document.getElementById('pct').innerText.replace(/\\n/g,' '),document.querySelectorAll('#grf svg rect').length,document.querySelectorAll('#ozi .kt').length,document.querySelectorAll('#ozg li').length,document.querySelectorAll('#ozg .og').length]")
        if j<1:print('MAC SS_a '+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode())
        g.evaluate("document.getElementById('shb').click()");g.wait_for_timeout(9000);s=g.evaluate("[[...document.querySelectorAll('#shn [data-o]')].map(x=>x.textContent).join('/'),(document.getElementById('sna_')?.innerText||'').replace(/\\n/g,' / ')]")
        g.evaluate("document.getElementById('usk').click();document.querySelector('#tb [data-k=kad]')?.click()");g.wait_for_timeout(5000);k=g.evaluate("[document.querySelectorAll('#kad svg').length,document.querySelectorAll('#kad .kdy p').length]")
        if j<1:print('MAC SS_b '+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode())
        j+=1;print('MAC',time.strftime('%H:%M:%S'),json.dumps([A,s,k],ensure_ascii=False),flush=True)
    print('MAC hata',set(e))
