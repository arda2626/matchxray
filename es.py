import subprocess
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
open('/tmp/b.py','w').write('''
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page()
    g.on('response',lambda r:print('MAC',r.url[-40:],r.status,r.text()[:150]) if '/detay' in r.url else None)
    for i in('jn-KUKV','jn-L3KZ'):
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(12000);print('MAC',i,g.evaluate("[MX.view(),MX.tab(),MX.cur().id,MX.cur().s,document.getElementById('cnl').hidden,document.getElementById('cnl').textContent.slice(0,300),document.getElementById('asd').textContent.slice(0,200)]"))
    b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
