import subprocess,os,time,json
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import concurrent.futures
J="""()=>{const X=MX,m=X.cur(),v=s=>{const x=document.querySelector(s);return !!(x&&x.offsetParent&&x.offsetHeight>4)};return [m.id,m.s,X.LG[m.lg]||m.x?.e,X.lv(m)?1:0,'saha:'+(v('#shb')?1:0),'grf:'+document.querySelectorAll('#grf svg rect').length,'ist:'+(v('#ozi .kt')?1:0),'gol:'+(v('#ozg ul')?1:0),'kod:'+(X.kod(m)?1:0),'ssn:'+(X.ssn(m)?1:0),'s2:'+(X.s2(m)?1:0),document.getElementById('score').textContent,[...document.querySelectorAll('[data-t=ozet] h3')].filter(x=>x.offsetParent).map(x=>x.textContent).slice(0,5).join('|')]}"""
with P() as p:
    b=p.chromium.launch(channel='chrome')
    c=b.new_context(viewport={'width':414,'height':896},timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[]
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(9000)
    L=g.evaluate("(()=>{const X=MX,o=[],n={};for(const m of X.MZ){if(!X.lv(m))continue;const k=m.lg+(m.x?.e||'');n[k]=(n[k]||0)+1;if(n[k]<2)o.push([m.id,m.s])}const s={};return o.filter(x=>{s[x[1]]=(s[x[1]]||0)+1;return s[x[1]]<=(x[1]==='fut'?40:3)})})()")
    print('MAC adet',len(L),flush=True);pg=[c.new_page() for _ in range(5)]
    for q in pg:q.on('pageerror',lambda x:e.append(str(x)[:160]))
    for n in range(0,len(L),5):
        q=L[n:n+5]
        for k,(i,s) in enumerate(q):pg[k].goto('https://matchxray.app/?z=%d#m_%s'%(time.time()*1000,i),wait_until='commit')
        g.wait_for_timeout(13000)
        for k in range(len(q)):
            try:pg[k].bring_to_front();pg[k].wait_for_timeout(1500);print('MAC',json.dumps(pg[k].evaluate(J),ensure_ascii=False),flush=True)
            except Exception as x:print('MAC HATA',q[k],str(x)[:120],flush=True)
    print('MAC hata',set(e))
