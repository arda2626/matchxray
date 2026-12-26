import subprocess,base64
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
K=r'''
import base64
from playwright.sync_api import sync_playwright as P
J="""()=>[typeof MX,document.querySelectorAll('#tl button').length,MX.MZ.filter(m=>MX.lv(m)&&/vol|ten|bas/.test(m.s)).map(m=>[...document.querySelectorAll('.m')].filter(x=>x.dataset.m===m.id).slice(0,1).map(x=>x.innerText.split(/\\s+/).join(' ')))]"""
N="""()=>{const m=MX.cur();return [document.getElementById('score').textContent,document.getElementById('kick').textContent.slice(0,20),[...document.querySelectorAll('#cse td:last-child,#asd .t')].map(x=>x.textContent).join('-')]}"""
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(14000);print('MAC',g.evaluate(J))
    ids=g.evaluate("()=>MX.MZ.filter(m=>MX.lv(m)&&m.s==='bas'&&MX.skor(m).as).map(m=>m.id)")
    for i in ids[:2]:
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(9000)
        for z in range(8):print('MAC',i,g.evaluate(N));g.wait_for_timeout(4000)
    print('MAC hata',e);b.close()
'''
open('/tmp/b.py','w').write(K);r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
