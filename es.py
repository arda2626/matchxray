import os,json,time,gzip,urllib.request as q,urllib.error as ue
K=os.environ['ALLSPORTS_KEY'].strip();H='allsportsapi2.p.rapidapi.com'
def g(y,yz=True):
    try:
        t=time.time();r=q.urlopen(q.Request('https://'+H+y,headers={'x-rapidapi-host':H,'x-rapidapi-key':K,'user-agent':'matchxray','accept-encoding':'gzip'}),timeout=30);b=r.read();n=len(b);h=r.headers
        if h.get('content-encoding')=='gzip':b=gzip.decompress(b)
        if yz:print('MAC',y,r.status,'inen',round(n/1024,1),'açık',round(len(b)/1024,1),'KB',round(time.time()-t,2),'sn kalan',h.get('x-ratelimit-requests-remaining'),{k:v for k,v in h.items() if 'bandwidth' in k.lower() or 'cache' in k.lower() or k.lower()=='age'})
        return json.loads(b) if b else {}
    except ue.HTTPError as e:print('MAC',y,'HATA',e.code,e.read().decode()[:120].replace(K,'***'));return {}
    except Exception as e:print('MAC',y,type(e).__name__);return {}
def ist(j):
    o=[]
    for p in(j.get('statistics') or [])[:1]:
        for G in p.get('groups',[]):
            for s in G.get('statisticsItems',[]):o.append(f"{s.get('name')} {s.get('home')}-{s.get('away')}")
    return o
F=g('/api/matches/live').get('events') or []
F.sort(key=lambda e:-((e.get('tournament') or {}).get('uniqueTournament') or {}).get('userCount',0))
print('MAC futbol',[((e['tournament'] or {}).get('name'),e.get('hasEventPlayerStatistics'),e['status']['description']) for e in F[:10]])
for e in F[:4]:print('MAC',e['tournament']['name'],e['homeTeam']['name'],'-',e['awayTeam']['name'],ist(g(f"/api/match/{e['id']}/statistics"))[:30]);time.sleep(.3)
g(f"/api/match/{F[0]['id']}/incidents");time.sleep(.3)
B=g('/api/basketball/matches/live').get('events') or []
for e in B[:2]:
    print('MAC',e['tournament']['name'],ist(g(f"/api/basketball/match/{e['id']}/statistics"))[:14]);time.sleep(.3)
if B:
    L=g(f"/api/basketball/match/{B[0]['id']}/lineups");P=((L.get('home') or {}).get('players') or []);print('MAC oyuncu',len(P),json.dumps((P[0] if P else {}).get('statistics'),ensure_ascii=False)[:500])
T=g('/api/tennis/events/live').get('events') or []
if T:g(f"/api/tennis/event/{T[0]['id']}/point-by-point");print('MAC tenis ist',ist(g(f"/api/tennis/event/{T[0]['id']}/statistics"))[:8])
V=g('/api/volleyball/matches/26/12/2026').get('events') or [];print('MAC voleybol gün',len(V),[(e['homeTeam']['name'],e['homeScore'].get('current'),e['awayScore'].get('current'),e['status']['type']) for e in V if 'SV League' in e['tournament']['name']][:8])
# gecikme: aynı basket maçı iki kaynakta ne zaman değişiyor
def ss():
    try:return {(m['home'],m['away']):(m['home_score'],m['away_score']) for m in json.loads(q.urlopen(q.Request('https://sportscore.com/api/v1/fixtures/?sport=basketball&date=2026-12-26&limit=500&src=matchxray.app',headers={'user-agent':'matchxray.app'}),timeout=20).read())['matches'] if m['status']=='live'}
    except Exception as e:return {}
g1={};g2={};t0=time.time()
for i in range(24):
    t=time.time();E=g('/api/basketball/matches/live',False).get('events') or [];n=time.time()
    for e in E:
        k=e['homeTeam']['name'];v=(e['homeScore'].get('current'),e['awayScore'].get('current'))
        if k in g1 and g1[k]!=v:print('MAC API',round(n-t0),k,v,'değişiklik yaşı',round(n-e['changes']['changeTimestamp']),'sn')
        g1[k]=v
    for k,v in ss().items():
        if k in g2 and g2[k]!=v:print('MAC SS',round(time.time()-t0),k[0],v)
        g2[k]=v
    time.sleep(max(0,9-(time.time()-t)))
