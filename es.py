import os,json,urllib.request,time,gzip,base64
from concurrent.futures import ThreadPoolExecutor as T
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    for d in range(3):
        try:
            s=urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read();return json.loads(s) if s else None
        except urllib.error.HTTPError as x:
            if x.code==429:time.sleep(1.2);continue
            return {'hata':x.code}
        except Exception as x:return {'hata':str(x)[:60]}
O={}
for s in ('football','basketball','tennis','volleyball','ice-hockey','handball','american-football','baseball','rugby','cricket','esport','esports','table-tennis','badminton','beach-volley','futsal','floorball','bandy','waterpolo','snooker','darts','aussie-rules','mma','minifootball','motorsport','cycling','padel'):
    t=[];p=1
    while p<25:
        j=al((('' if s=='football' else s+'/'))+f'scheduled-tournaments/26/12/2026/page/{p}');time.sleep(.13)
        if not j or 'scheduled' not in j:
            if p==1:t=j;
            break
        t+=j['scheduled']
        if not j.get('hasNextPage'):break
        p+=1
    l=al(('matches/live' if s=='football' else s+('/events/live' if s=='tennis' else '/matches/live')));time.sleep(.13)
    L=(l or {}).get('events')
    print('MAC',s,'turnuva',len(t) if isinstance(t,list) else t,'sayfa',p,'canli',len(L) if L is not None else l)
    if isinstance(t,list):O[s]=[(x['tournament'].get('uniqueTournament',{}).get('id'),x['tournament'].get('name'),x['tournament'].get('category',{}).get('name'),{a:b for a,b in x.items() if a!='tournament'}) for x in t][:60]
    if L:O['canli_'+s]=L[:2]
for s in('esport','cricket','table-tennis','darts','snooker'):
    if O.get(s):
        u=O[s][0][0];j=al(f'{s}/tournament/{u}/schedules/26/12/2026');O['gun_'+s]=(j or {}).get('events',[])[:2];print('MAC gun',s,u,len((j or {}).get('events',[])))
b=base64.b64encode(gzip.compress(json.dumps(O).encode())).decode()
for i in range(0,len(b),3000):print('MAC RES',i//3000,b[i:i+3000])
