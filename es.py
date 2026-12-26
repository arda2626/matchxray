import subprocess,os,time,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    for i in('be-BRUCHA','th-BURBAN','ln-ALDWOK','EVESUN'):
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(12500);print('MAC',i,g.evaluate("[document.querySelectorAll('#grf svg rect').length,[...document.querySelectorAll('[data-t=ozet] h3')].filter(x=>x.offsetParent).map(x=>x.textContent).slice(0,4)]"),flush=True)
        if i[0]=='b':print('MAC SS_%s '%i+base64.b64encode(g.locator('#grf').screenshot(type='jpeg',quality=70,scale='css')).decode(),flush=True)
    print('MAC hata',e)
