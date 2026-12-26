import subprocess,os,time
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_context(viewport={'width':414,'height':900},timezone_id='Europe/Istanbul',locale='tr-TR').new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    for i in('EVESUN','FULBRI','IPSBRE','TOTBOU'):
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(9000);g.evaluate("document.getElementById('shb').click()");g.wait_for_timeout(8000);print('MAC',i,g.evaluate("[document.getElementById('score').textContent,document.getElementById('kick').textContent,[...document.querySelectorAll('#shn [data-o]')].map(x=>x.textContent).join('/'),(document.getElementById('sna_')?.innerText||'').replace(/\\n/g,' / ')]"),flush=True)
    print('MAC hata',e)
