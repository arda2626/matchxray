import json,urllib.request,os,subprocess
def al(u):return json.loads(urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev'+u,headers={'user-agent':'Mozilla/5.0'}),timeout=30).read())
j=al('/canli?t=1');print('MAC',j['n'],j['h'],len(j['m']),len(j['t']),{k:v['s'] for k,v in j['m'].items() if v.get('e')})
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
open('/tmp/b.py','w').write('''
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    for i in('au-WSWNEW','jn-KUKV'):
        g.goto('about:blank');g.goto('https://matchxray.app/#m_'+i);g.wait_for_timeout(15000);print('MAC',i,g.evaluate("[document.getElementById('score').textContent,document.getElementById('kick').textContent,[...document.querySelectorAll('#cnl .kt,#ssd .kt,#asd .kt')].map(x=>x.closest('#cnl,#ssd,#asd').id+':'+x.textContent.slice(0,200))]"))
    print('MAC',g.evaluate("JSON.stringify(MX.MZ.filter(m=>MX.skor(m)&&MX.skor(m).st==='in'&&m.s==='ten').map(m=>(v=>[m.id,v.d,v.as?'hizli':'yavas'])(MX.skor(m))))"),'hata',e);b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
