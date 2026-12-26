import subprocess,os,time,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    for i in('AVLLEE','be-BRUCHA','th-BURBAN'):
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(11000);print('MAC',i,g.evaluate("document.querySelectorAll('#grf path[stroke=\"#4ade80\"]').length"));print('MAC SS_%s '%i+base64.b64encode(g.locator('#grf').screenshot(type='jpeg',quality=75)).decode())
    print('MAC hata',e)
