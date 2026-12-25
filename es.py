import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})
import os
if not os.environ.get('VENV'):
    r=subprocess.run('python3 -m venv /tmp/v && /tmp/v/bin/pip install -q playwright && /tmp/v/bin/playwright install --with-deps webkit',shell=True,capture_output=True,text=True);print('MAC kurulum',r.returncode,r.stderr[-200:].replace(chr(10),' '),flush=True)
    os.environ['VENV']='1';os.execv('/tmp/v/bin/python',['/tmp/v/bin/python',__file__])
from playwright.sync_api import sync_playwright as P
import time
import base64,re,collections,time
r=json.loads(al('https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates=20261220'));EV=[x for x in r['events'] if x['shortName']=='IPS @ BHA'][0];e=EV['id'];C=EV['competitions'][0]
U=f'https://sports.core.api.espn.com/v2/sports/soccer/leagues/eng.1/events/{e}/competitions/{e}/plays?limit=300&page=';J=[]
for q in range(1,6):J+=json.loads(al(U+str(q)))['items']
hi=[c['team']['id'] for c in C['competitors'] if c['homeAway']=='home'][0]
S=json.loads(al('https://matchxray.app/saha.js')[len('window.SAHA='):].rstrip().rstrip(';'))['M']
with P() as p:
    er=[];b=p.webkit.launch();g=b.new_page();g.goto('https://matchxray.app/');g.wait_for_timeout(6000)
    i,t=g.evaluate("i=>{const m=MX.MZ.filter(m=>i.includes(m.id)&&m.lg==='en'&&+m.t>Date.now()).sort((a,b)=>a.t-b.t)[0];return[m.id,+m.t]}",list(S));N=str(S[i]['e']);print('MAC mac',i,len(J))
    c=b.new_context(timezone_id='Europe/Istanbul',locale='tr-TR',viewport={'width':414,'height':760},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda x:er.append(str(x)[:300]))
    g.add_init_script("{const D=Date,k=%d-D.now(),q=D.now.bind(D);globalThis.Date=class extends D{constructor(...a){a.length?super(...a):super(q()+k)}static now(){return q()+k}}}"%(t+40*60000))
    st={'n':30};ok={'access-control-allow-origin':'*'};c2=json.loads(json.dumps(C));c2['id']=N;c2['status']={'period':1,'clock':600,'displayClock':"10'",'type':{'state':'in','name':'STATUS_FIRST_HALF'}}
    def sb(r):r.fulfill(json={'events':[{'id':N,'competitions':[c2]}]},headers=ok)
    def pl(r):
        q=dict(x.split('=') for x in r.request.url.split('?')[1].split('&'));l=int(q['limit']);s=int(q['page']);L=J[:st['n']];r.fulfill(json={'count':len(L),'pageCount':-(-len(L)//l),'pageIndex':s,'items':L[(s-1)*l:s*l]},headers=ok)
    g.route('**/scoreboard*',sb);g.route('**/plays?*',pl);g.goto('https://matchxray.app/#m_'+i);g.wait_for_selector('#shb:visible',timeout=60000);g.wait_for_timeout(1500);g.click('#shb');n=0;son='';lg=collections.Counter();tv=0
    im=[k for k,x in enumerate(J) if re.search('Goal(?! Kick)|Corner|Yellow|Offside|Shot|Free Kick|Substi|Delay|Halftime',x['type']['text'])]
    # önemli anların çevresini oynat
    T0=time.time();hed=[k for k in im if k>60][:200]
    while time.time()-T0<210:
        x=g.evaluate("(document.querySelector('#cvy')?.textContent||'')+' | '+(document.querySelector('#cvp')?.textContent||'')")
        if x!=son:
            son=x;print('MAC an',round(time.time()-T0,1),st['n'],x[:110]);lg[x.split(' | ')[0][:9]]+=1
            if n<8 and re.match('Kurtar|Gol!|Korner|Dışarı|Serbest|Ofsayt|Sarı',x) and time.time()-tv>9:
                g.wait_for_timeout(700);tv=time.time();d=base64.b64encode(g.screenshot(type='jpeg',quality=50,clip={'x':0,'y':60,'width':414,'height':420})).decode()
                for q in range(0,len(d),3000):print('MAC RES',n,d[q:q+3000])
                n+=1
        g.wait_for_timeout(200)
        if time.time()-st.get('z',0)>5.2:
            st['z']=time.time();k=next((k for k in hed if k>st['n']),None)
            st['n']=min(len(J),k+1 if k and k-st['n']<14 else st['n']+3 if not k else (k-3))
    print('MAC hata',er)
