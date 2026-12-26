import os,json,time,gzip,urllib.request as q,urllib.error as ue
K=os.environ['ALLSPORTS_KEY'].strip();H='allsportsapi2.p.rapidapi.com';N=[0]
def g(y):
    if N[0]>=34:return {}
    N[0]+=1;time.sleep(.35)
    try:
        r=q.urlopen(q.Request('https://'+H+y,headers={'x-rapidapi-host':H,'x-rapidapi-key':K,'user-agent':'matchxray','accept-encoding':'gzip'}),timeout=40);b=r.read();n=len(b)
        if r.headers.get('content-encoding')=='gzip':b=gzip.decompress(b)
        print('MAC',y,r.status,round(n/1024),'KB kalan',r.headers.get('x-ratelimit-requests-remaining'));return json.loads(b) if b else {}
    except ue.HTTPError as e:print('MAC',y,'HATA',e.code);return {}
    except Exception as e:print('MAC',y,type(e).__name__);return {}
def ist(j):return [s.get('name') for p in(j.get('statistics') or [])[:1] for G in p.get('groups',[]) for s in G.get('statisticsItems',[])]
D='20/12/2026'
for sp in('','basketball','ice-hockey','volleyball','handball','american-football','tennis','baseball'):
    P='/api/'+(sp+'/' if sp else '');j=g(P+f'scheduled-tournaments/{D}/page/1')
    S=j.get('scheduled') or j.get('tournaments') or j.get('scheduledTournaments') or [];k=[k for k in j]
    if not S:
        for v in j.values():
            if isinstance(v,list):S=v;break
    U=[(x.get('tournament') or x) for x in S];ad=lambda t:(t.get('uniqueTournament') or t);U.sort(key=lambda t:-(ad(t).get('userCount') or 0))
    print('MAC ==',sp or 'futbol','alan',k,'ilk sayfada lig',len(U),'devamı',j.get('hasNextPage'),[ad(t).get('name') for t in U[:12]])
    if not U:continue
    sec=[U[0]]
    if not sp:sec+=[t for t in U if 'Süper Lig' in ad(t).get('name','')][:1]+[U[-1]]
    elif sp in('basketball','volleyball','handball'):sec+=[U[-1]]
    for t in sec:
        i=ad(t).get('id');y=P+f'tournament/{i}/'+('scheduled-events/2026-12-20' if sp=='tennis' else f'schedules/{D}');E=[e for e in(g(y).get('events') or []) if e['status']['type']=='finished']
        if E:
            x=ist(g(P+('event' if sp=='tennis' else 'match')+f"/{E[0]['id']}/statistics"));print('MAC   *',ad(t).get('name'),((ad(t).get('category') or {}).get('name')),'istatistik',len(x),x[:26])
        else:print('MAC   *',ad(t).get('name'),'biten maç yok')
