import subprocess,os,time,base64,json
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':414,'height':896},device_scale_factor=1,has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    def ss(n):print('MAC SS_%s '%n+base64.b64encode(g.screenshot(type='jpeg',quality=60,full_page=True)).decode(),flush=True)
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(8000)
    L=g.evaluate("""(()=>{const X=MX,V=X.MZ.filter(m=>X.lv(m)),b=(f)=>V.find(f)?.id;return{en:b(m=>/^(en|es|it|de|fr|tr|be|sc)$/.test(m.lg)),kucuk:b(m=>m.s==='fut'&&X.ssn(m)&&m.id[1]!=='-'&&!/^(en|be|sc)$/.test(m.lg)),bas:b(m=>m.s==='bas'&&m.id[1]!=='-'),vol:b(m=>m.s==='vol'&&m.id[1]!=='-'),ten:b(m=>m.s==='ten'),bitti:X.MZ.find(m=>m.s==='fut'&&X.fin(m)&&/^(en|es|it|be|nl|pt|ch)$/.test(m.lg))?.id,once:X.MZ.find(m=>m.s==='fut'&&!X.started(m)&&/^(en|sc)$/.test(m.lg))?.id}})()""");print('MAC',L,flush=True)
    for n,i in L.items():
        if not i:continue
        g.goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i));g.wait_for_timeout(11000)
        g.evaluate("(()=>{for(const s of ['#nav','#hd'])document.querySelector(s)?.style.setProperty('position','absolute')})()")
        print('MAC DUZ',n,json.dumps(g.evaluate("[...document.querySelectorAll('#mac h3')].filter(x=>x.offsetParent).map(x=>x.textContent)"),ensure_ascii=False),flush=True);ss('m_'+n)
        if n in('en','bas'):
            for t in g.evaluate("[...document.querySelectorAll('#mac [role=tab],#tabs button,#mt button')].map(x=>x.textContent)"):print('MAC TAB',t)
    print('MAC hata',e)
