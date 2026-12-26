import subprocess,os,time,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':1440,'height':900},timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss(n):print('MAC SS_%s '%n+base64.b64encode(g.screenshot(type='jpeg',quality=82)).decode(),flush=True)
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(9000);ss('1-ana-ekran')
    g.evaluate("scrollTo(0,560)");g.wait_for_timeout(1000);ss('2-tahminler-ve-maclar');g.evaluate("scrollTo(0,0)")
    i=g.evaluate("(()=>{const L=MX.MZ.filter(m=>m.s==='fut'&&MX.lv(m)&&m.id[1]!=='-');return(L.find(m=>MX.ssn(m)&&m.id.startsWith('ti'))||L.find(m=>MX.ssn(m))||L[0]||MX.MZ.find(m=>MX.lv(m)))?.id})()");print('MAC',i)
    g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(11000);ss('3-mac')
    g.evaluate("(()=>{const b=document.getElementById('shb');if(b&&!b.hidden)b.click()})()");g.wait_for_timeout(16000);ss('4-canli-saha')
    g.evaluate("(document.querySelector('.ktg')||document.body).scrollIntoView({block:'center'})");g.wait_for_timeout(1500);ss('5-istatistik')
    for v,n in(('kup','6-hazir-tahminler'),('karne','7-karne')):
        g.goto('https://matchxray.app/?z=%d'%(time.time()*1000));g.wait_for_timeout(6000);g.evaluate("v=>document.querySelector(`#nav [data-v=${v}]`).click()",v);g.wait_for_timeout(3000);ss(n)
    print('MAC hata',e)
