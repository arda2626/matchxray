import subprocess
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
open('/tmp/b.py','w').write('''
import base64
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0
    def ss():
        global n
        s=base64.b64encode(g.screenshot(type='jpeg',quality=60)).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    for i in('au-WSWNEW','ii-BALPER'):
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(12000)
        g.evaluate("[...document.querySelectorAll('button')].find(x=>/Canlı saha/.test(x.textContent)&&x.offsetParent)?.click()");g.wait_for_timeout(14000);ss()
    g.goto('about:blank');g.goto('https://matchxray.app/#m_ri-TG30T');g.wait_for_timeout(9000);ss()
    b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
