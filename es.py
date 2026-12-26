import os,json,time,gzip,urllib.request as q,urllib.error as ue
K=os.environ['ALLSPORTS_KEY'].strip();H='allsportsapi2.p.rapidapi.com'
def g(y):
    time.sleep(.35)
    try:
        r=q.urlopen(q.Request('https://'+H+y,headers={'x-rapidapi-host':H,'x-rapidapi-key':K,'user-agent':'matchxray','accept-encoding':'gzip'}),timeout=40);b=r.read();n=len(b)
        if r.headers.get('content-encoding')=='gzip':b=gzip.decompress(b)
        print('MAC',y,r.status,round(n/1024),'KB kalan',r.headers.get('x-ratelimit-requests-remaining'));return json.loads(b) if b else {}
    except ue.HTTPError as e:print('MAC',y,'HATA',e.code);return {}
    except Exception as e:print('MAC',y,type(e).__name__);return {}
def ist(j):return [s.get('name') for p in(j.get('statistics') or [])[:1] for G in p.get('groups',[]) for s in G.get('statisticsItems',[])]
D='25/12/2026'
def ev(sp):
    for y in([f'/api/matches/{D}'] if sp=='football' else [f'/api/{sp}/matches/{D}',f'/api/{sp}/events/{D}']):
        E=g(y).get('events') or []
        if E:return E
    return []
for sp in('football','basketball','ice-hockey','volleyball','handball','tennis','american-football','baseball','rugby'):
    E=ev(sp);L={}
    for e in E:
        u=(e.get('tournament') or {}).get('uniqueTournament') or {};L.setdefault(u.get('name') or e['tournament']['name'],[]).append(e)
    print('MAC ==',sp,'maç',len(E),'lig',len(L))
    S=sorted(L.items(),key=lambda x:-(((x[1][0].get('tournament') or {}).get('uniqueTournament') or {}).get('userCount') or 0));print('MAC   ',[k for k,_ in S[:14]])
    F=[v for v in S if any(e['status']['type']=='finished' for e in v[1])]
    for n,v in([F[0],F[-1]] if len(F)>1 else F):
        e=next(e for e in v if e['status']['type']=='finished');y='/api/'+('' if sp=='football' else sp+'/')+('event' if sp=='tennis' else 'match')+f"/{e['id']}/statistics";x=ist(g(y));print('MAC    ist',n,len(x),x[:22])
