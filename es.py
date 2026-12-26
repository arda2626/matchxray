import subprocess
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
open('/tmp/b.py','w').write('''
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(14000);print('MAC',g.evaluate("[typeof MX,document.querySelectorAll('#tl button').length,JSON.stringify(MX.MZ.filter(m=>MX.lv(m)&&/vol|ten|bas/.test(m.s)).map(m=>[...document.querySelectorAll('.m[data-m=\\\\"'+m.id+'\\\\"]')].slice(0,1).map(x=>x.innerText.replace(/\\\\s+/g,' '))))]"),'hata',e);b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
