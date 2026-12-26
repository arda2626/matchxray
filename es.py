import os,subprocess as sp
if not os.environ.get('MXV'):
    sp.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True);os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import base64
def res(g,n):
    g.screenshot(path='s.jpg',type='jpeg',quality=62);s=base64.b64encode(open('s.jpg','rb').read()).decode()
    for i in range(0,len(s),6000):print('MAC RES',n,s[i:i+6000])
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'device_scale_factor':1},timezone_id='Europe/Istanbul');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    N="(()=>{const n=document.getElementById('nav').getBoundingClientRect();return[Math.round(innerHeight-n.bottom),document.documentElement.scrollWidth-innerWidth]})()"
    g.goto('https://matchxray.app/');g.wait_for_timeout(9000);print('MAC menu',g.evaluate(N));res(g,0)
    g.evaluate("document.body.scrollTop=900");g.wait_for_timeout(700);print('MAC kay',g.evaluate(N));res(g,1)
    g.evaluate("document.querySelector('.gsc .cc')?.click()");g.wait_for_timeout(2500);res(g,2)
    g.evaluate("document.querySelector('#tl .day .m[data-m],#tl .day [data-m]')?.click()");g.wait_for_timeout(6000);res(g,3)
    g.evaluate("document.querySelector('#shb:not([hidden])')?.click()");g.wait_for_timeout(5000);res(g,4)
    for i,t in enumerate(('statistik','Kadro')):
        g.evaluate("t=>[...document.querySelectorAll('#tb button')].find(x=>x.textContent.includes(t))?.click()",t);g.wait_for_timeout(3000);res(g,5+i)
    g.goto('https://matchxray.app/#kup');g.reload();g.wait_for_timeout(5000);g.evaluate("document.querySelector('.kt_')?.click()");g.wait_for_timeout(1200);print('MAC tahmin',g.evaluate(N));res(g,7)
    print('MAC kupon kelimesi',g.evaluate("(document.body.innerText.match(/kupon/gi)||[]).length"));print('MAC hata',e)
