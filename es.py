import json,os,sys,subprocess,time,urllib.request
def al(u):
    t=time.time();r=urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev'+u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);s=r.read();return json.loads(s),len(s),round(time.time()-t,2)
for i in range(3):
    j,b,s=al('/canli?t=1');print('MAC',i,'yas',round(time.time()-j['z']/1e3),'kullanim',j['n'],'hata',j['h'],'boyut',b,'sn',s,'mac',len(j['m']),'tenis',len(j.get('t',[])))
    time.sleep(11)
print('MAC',json.dumps(j['m'])[:2500]);print('MAC',json.dumps(j.get('t'))[:600])
for i in list(j['m'])[:14]:
    d,_,_=al('/detay?m='+i);print('MAC detay',i,len(d['l']),json.dumps(d['l'])[:200])
if not os.environ.get('MXV'):
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True);os.environ['MXV']='1'
    open('/tmp/b.py','w').write('''
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(30000)
    F="JSON.stringify(MX.MZ.filter(m=>MX.skor(m)&&MX.skor(m).st==='in').map(m=>(v=>[m.id,v.s.join('-'),v.d,v.as?'hizli':'yavas'])(MX.skor(m))))"
    print('MAC',g.evaluate(F));g.wait_for_timeout(25000);print('MAC',g.evaluate(F));print('MAC hata',e);b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
