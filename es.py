import subprocess,os,time,json,base64
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
J="""()=>{const X=MX,m=X.cur(),v=s=>{const x=document.querySelector(s);return !!(x&&x.offsetParent&&x.offsetHeight>4)};return [m.id,(X.LG[m.lg]||m.x?.e||'').slice(0,28),'saha:'+(v('#shn .sns')||v('#shs')?1:0),[...document.querySelectorAll('#shn [data-o]')].map(x=>x.textContent).join('/'),(document.getElementById('sna_')||document.getElementById('syb'))?.innerText.replace(/\\n/g,' / '),'grf:'+document.querySelectorAll('#grf svg rect').length,'ist:'+(v('#ozi .kt')?1:0),'gol:'+(v('#ozg ul')?1:0),'ssy:'+(X.ssy?.(m)?1:0),document.getElementById('score').textContent,[...document.querySelectorAll('[data-t=ozet] h3')].filter(x=>x.offsetParent).map(x=>x.textContent).slice(0,4).join('|')]}"""
with P() as p:
    b=p.chromium.launch(channel='chrome')
    c=b.new_context(viewport={'width':414,'height':1300},timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[]
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(9000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(!X.lv(m)||!/^(fut|ten|vol|hok)$/.test(m.s))continue;const k=m.lg+(m.x?.e||'');n[k]=(n[k]||0)+1;if(n[k]<2)o.push([m.id,m.s,X.kod(m)?1:0])}const s={};return o.sort((a,b)=>b[2]-a[2]).filter(x=>{s[x[1]]=(s[x[1]]||0)+1;return s[x[1]]<=(x[1]==='fut'?42:4)})})()")
    print('MAC adet',len(L),flush=True);pg=[c.new_page() for _ in range(5)];j=0
    for q in pg:q.on('pageerror',lambda x:e.append(str(x)[:200]))
    for n in range(0,len(L),5):
        q=L[n:n+5]
        for k,x in enumerate(q):pg[k].goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,x[0]),wait_until='commit')
        g.wait_for_timeout(11000)
        for k,x in enumerate(q):
            try:
                pg[k].bring_to_front();pg[k].wait_for_timeout(900);pg[k].evaluate("(()=>{const b=document.getElementById('shb');if(b&&!b.hidden)b.click()})()");pg[k].wait_for_timeout(3800);print('MAC',json.dumps(pg[k].evaluate(J),ensure_ascii=False),flush=True)
                if x[0].startswith(('be-','ln-','AVL','ch-')) and j<3:print('MAC SS_%d '%j+base64.b64encode(pg[k].screenshot(type='jpeg',quality=62)).decode(),flush=True);j+=1
            except Exception as y:print('MAC HATA',x,str(y)[:120],flush=True)
    print('MAC hata',set(e))
