import os,json,gzip,base64,urllib.request,time,threading
from concurrent.futures import ThreadPoolExecutor as T
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/';K=threading.Lock();son=[0];N=[0]
def al(y):
    for d in range(4):
        with K:
            b=max(time.time(),son[0]+.17);son[0]=b
        time.sleep(max(0,b-time.time()));N[0]+=1
        try:
            s=urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read();return json.loads(s) if s else None
        except urllib.error.HTTPError as x:
            if x.code==429:time.sleep(1.5);continue
            return None
        except Exception:time.sleep(1)
    return None
O={};Lg={17:'en',8:'es',23:'it',35:'de',34:'fr',52:'tr'}
for u in Lg:
    S=(al(f'tournament/{u}/seasons') or {}).get('seasons',[]);print('MAC',Lg[u],[(s['id'],s.get('year')) for s in S[:3]])
    for s in S[:2]:
        for p in range(0,14):
            j=al(f"tournament/{u}/season/{s['id']}/matches/last/{p}") or al(f"tournament/{u}/season/{s['id']}/events/last/{p}")
            E=(j or {}).get('events',[])
            for e in E:
                if e['status']['type']=='finished' and e['homeScore'].get('normaltime',e['homeScore'].get('current')) is not None:O[e['id']]=[Lg[u],e['startTimestamp'],e['homeTeam']['id'],e['awayTeam']['id'],e['homeScore'].get('normaltime',e['homeScore'].get('current')),e['awayScore'].get('normaltime',e['awayScore'].get('current')),None,None]
            if not (j or {}).get('hasNextPage'):break
    print('MAC',Lg[u],len([1 for v in O.values() if v[0]==Lg[u]]),'soru',N[0],flush=True)
ID=sorted(O,key=lambda i:-O[i][1])[:3200];t0=time.time()
def xg(i):
    if time.time()-t0>430:return
    j=al(f'match/{i}/statistics')
    for p in (j or {}).get('statistics',[]):
        if p['period']=='ALL':
            for g in p['groups']:
                for q in g['statisticsItems']:
                    if q['name']=='Expected goals':O[i][6],O[i][7]=float(q['home']),float(q['away'])
with T(5) as x:list(x.map(xg,ID))
print('MAC toplam',len(O),'xg',sum(v[6] is not None for v in O.values()),'soru',N[0])
b=base64.b64encode(gzip.compress(json.dumps(list(O.values())).encode())).decode()
for i in range(0,len(b),3000):print('MAC RES',i//3000,b[i:i+3000])
