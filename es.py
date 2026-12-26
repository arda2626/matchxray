import subprocess,os,json,time,urllib.request
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
if not os.environ.get('MXV'):
    s=al('https://matchxray-api.ardarn26.workers.dev/sayi');print('MAC',{k:v for k,v in s.items() if k!='gun'},[x for x in s.get('gun',[])][:12],flush=True)
    subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True)
    os.environ['MXV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
B=al('https://matchxray.app/bildir.json');ID={m[0] for m in B['M']}|{m[0] for m in B.get('AZ') or []};A=set(al('https://matchxray.app/aslist.json'))
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.webkit.launch();c=b.new_context(**{**p.devices['iPhone 11'],'timezone_id':'Europe/Istanbul','locale':'tr-TR'});g=c.new_page()
    g.goto('https://matchxray.app/?z=%d'%time.time());g.wait_for_timeout(9000)
    L=g.evaluate("MX.MZ.filter(m=>m.t>Date.now()-864e5/4&&m.t<Date.now()+864e5).map(m=>[m.id,m.s,MX.T[m.h][0],MX.lv(m)?1:0])")
    yok=[x for x in L if x[0] not in ID and not(x[0][:2]=='a-' and x[0].split('-')[2] in A)]
    import collections
    print('MAC toplam',len(L),'bildirimsiz',len(yok),collections.Counter((x[0].split('-')[0],x[1]) for x in yok),flush=True);print('MAC',yok[:12],[x for x in L if x[3]][:60])
