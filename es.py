import os,subprocess as sp
if not os.environ.get('MXV'):
    r=sp.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True,text=True);print('MAC kurulum',r.returncode,flush=True);os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import base64,io
def res(n):
    s=base64.b64encode(open('s.jpg','rb').read()).decode()
    for i in range(0,len(s),6000):print('MAC RES',n,s[i:i+6000])
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'device_scale_factor':1},timezone_id='Europe/Istanbul');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(9000)
    J="JSON.stringify([...document.querySelectorAll('.gsw button')].map(x=>[x.firstChild.textContent,Math.round(x.getBoundingClientRect().left)]).slice(0,7))"
    print('MAC gun',g.evaluate(J));g.screenshot(path='s.jpg',type='jpeg',quality=70);res(0)
    g.evaluate("document.querySelector('.gsl').scrollLeft=0");g.wait_for_timeout(600);print('MAC gecmis',g.evaluate(J));g.screenshot(path='s.jpg',type='jpeg',quality=70);res(1)
    g.reload();g.wait_for_timeout(8000);print('MAC yenile',g.evaluate(J))
    print('MAC net',g.evaluate("[...document.querySelectorAll('.ntk strong')].map(x=>x.textContent).join(' | ')"));print('MAC karne',g.evaluate("document.querySelector('.khr')?.innerText").replace('\n',' | '))
    g.evaluate("document.querySelector('.ntk [data-m]').click()");g.wait_for_timeout(3000);print('MAC mac',g.evaluate("document.getElementById('ndr_').innerText"))
    g.goto('https://matchxray.app/karne/');print('MAC karne sayfasi',g.evaluate("document.querySelector('.i7').innerText").replace('\n',' '));print('MAC hata',e)
