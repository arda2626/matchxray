import subprocess,os,time,base64,json
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':414,'height':2300},device_scale_factor=1,has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss(n):print('MAC SS_%s '%n+base64.b64encode(g.screenshot(type='jpeg',quality=62)).decode(),flush=True)
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("(()=>{const X=MX,V=X.MZ.filter(m=>X.lv(m)),b=f=>V.find(f)?.id;return{en:b(m=>/^(en|es|it|be|nl|pt|sc|ch)$/.test(m.lg)),th:b(m=>m.lg==='th'),bas:b(m=>m.s==='bas'&&m.id[1]!=='-'),hok:b(m=>m.s==='hok')}})()");print('MAC',L)
    for v in('cn','kup','zin','karne'):
        g.evaluate("v=>document.querySelector(`#nav [data-v=${v}]`).click()",v);g.wait_for_timeout(2500);ss('s_'+v)
    for n,i in L.items():
        if not i:continue
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(12000);ss(n+'_ozet')
        if g.evaluate("!!document.querySelector('#tb [data-k=ist]')"):g.evaluate("document.querySelector('#tb [data-k=ist]').click()");g.wait_for_timeout(3000);ss(n+'_ist')
    print('MAC hata',e)
