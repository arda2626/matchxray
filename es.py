import subprocess,os,json,time,base64,urllib.request
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
r=urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev/sayi',headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'})).read();print('MAC sayi',{k:v for k,v in json.loads(r).items() if k!='gun'},flush=True)
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(!X.lv(m))continue;const k=m.s+(m.id[1]==='-'?m.id[0]:'');n[k]=(n[k]||0)+1;if(n[k]<=(m.s==='fut'?2:1))o.push([m.id,m.s])}return o.sort((a,b)=>(b[1]==='fut')-(a[1]==='fut'))})()");j=0;print('MAC',L,flush=True)
    for i,s in L[:8]:
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(7000);D=[]
        if s=='fut':
            g.evaluate("(()=>{const b=document.getElementById('shb');if(b&&!b.hidden&&b.getAttribute('aria-expanded')!=='true')b.click()})()")
            for _ in range(20 if j<2 else 1):
                g.wait_for_timeout(1500);t=g.evaluate("(document.getElementById('sna_')?.innerText||'').replace(/\\n/g,' / ')")
                if t and (not D or D[-1]!=t):D.append(t)
        print('MAC',i,s,D,g.evaluate("[document.querySelectorAll('#grf svg rect').length,document.querySelectorAll('.ktg').length,document.querySelectorAll('.ktc').length,[...document.querySelectorAll('.kts button')].map(x=>x.textContent).join('/'),[...document.querySelectorAll('.cvh h3')].filter(x=>x.offsetParent).slice(0,6).map(x=>x.textContent).join('|'),document.documentElement.scrollWidth]"),flush=True)
        if s=='fut' and j<2 and D:
            print('MAC SS%d'%j,base64.b64encode(g.screenshot(type='jpeg',quality=60,scale='css')).decode(),flush=True);j+=1
    print('MAC hata',e)
