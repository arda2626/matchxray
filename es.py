import os,json,gzip,base64,urllib.request,subprocess
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    try:return json.loads(urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read())
    except Exception as x:return {'hata':str(x)[:120]}
E=al('matches/live').get('events',[]);O={}
sec=[e for e in E if e['homeTeam']['name'] in('Western Sydney Wanderers','Bali United FC','City Club Dhaka','Siem Reap United')]+[e for e in E if e.get('hasEventPlayerStatistics')][:2]
for e in {x['id']:x for x in sec}.values():
    i=e['id'];d={y:al(f'match/{i}/{y}') for y in('graph','shotmap','incidents','commentary','average-positions')};O[e['homeTeam']['name']]=d
    print('MAC',e['homeTeam']['name'],e['status']['description'],{a:(len(json.dumps(b)),b.get('hata')) for a,b in d.items()})
b=base64.b64encode(gzip.compress(json.dumps(O).encode())).decode()
for i in range(0,len(b),3000):print('MAC RES',i//3000,b[i:i+3000])
subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright',shell=True,capture_output=True)
open('/tmp/b.py','w').write('''
import base64
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(channel='chrome');c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Istanbul',locale='tr-TR');g=c.new_page();n=0
    for i in('au-WSWNEW','ii-BALPER',''):
        g.goto('about:blank');g.goto('https://matchxray.app/'+('#m_'+i if i else ''));g.wait_for_timeout(14000)
        if not i:g.evaluate("document.querySelector('dialog[open]')?.close()")
        s=base64.b64encode(g.screenshot(type='jpeg',quality=60)).decode()
        for j in range(0,len(s),3000):print('MAC SS%d %d %s'%(n,j//3000,s[j:j+3000]))
        n+=1
    b.close()
''');r=subprocess.run(['/tmp/v/bin/python','/tmp/b.py'],capture_output=True,text=True);print(r.stdout,r.stderr[-500:].replace(chr(10),' MAC '))
