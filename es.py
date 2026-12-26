import subprocess,os,time,json,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();D={**p.devices['iPhone 11']};D['viewport']={'width':414,'height':1700};D['device_scale_factor']=1;c=b.new_context(**{**D,'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));j=0
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(m.s!=='fut'||!X.started(m)||Date.now()-m.t>5*36e5||m.t>Date.now()-50*6e4)continue;n[m.lg]=(n[m.lg]||0)+1;if(n[m.lg]<2)o.push(m.id)}const k=o.filter(i=>/^(be|nl|pt|sc|en|ch|th|sa|gr)-|^[A-Z]/.test(i));return[...k,...o.filter(i=>!k.includes(i))].slice(0,14)})()")
    for i in L:
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(9500)
        T=g.evaluate("[[...document.querySelectorAll('[data-t=ozet] h3')].filter(x=>x.offsetParent).map(x=>x.textContent).slice(0,4),document.querySelectorAll('#ozg .os').length,document.querySelectorAll('#ozg .ov').length,(document.getElementById('ozg').innerText.match(/Sakatland/g)||[]).length]")
        if j<2 and T[1]:print('MAC SS_%da '%j+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode(),flush=True)
        g.evaluate("document.querySelector('#tb [data-k=kad]')?.click()");g.wait_for_timeout(4500);K=g.evaluate("[document.querySelectorAll('#ayp .dgl li').length,document.querySelectorAll('#kad [data-dg]').length]")
        if j<2 and T[1]:print('MAC SS_%db '%j+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode(),flush=True);j+=1
        print('MAC',i,json.dumps(T,ensure_ascii=False),K,flush=True)
    print('MAC hata',set(e))
