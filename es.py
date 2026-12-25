import os,json,urllib.request as U,datetime as d,collections as C
K=os.environ.get('FUTBOL_KEY','').strip();g=d.date.today();T=[str(g),str(g+d.timedelta(1))]
def al(u,h={}):
    try:return json.loads(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app',**h}),timeout=40).read())
    except Exception as e:
        try:b=e.read()[:200]
        except Exception:b=''
        return {'HATA':str(e)[:80]+str(b)}
import re
p=re.compile('friend|univ|india|college|youth|itf|m15|bali|wbl|women',re.I)
j=al('https://v3.football.api-sports.io/fixtures?date='+T[0],{'x-apisports-key':K});c=C.Counter()
for x in j.get('response',[]):c[(x['league']['id'],x['league']['country'],x['league']['name'],x['fixture']['status']['short'])]+=1
print('MAC FUT',len(j.get('response',[])),j.get('errors'),[(k,v) for k,v in c.items() if p.search(k[2]+k[1])])
j=al('https://v1.basketball.api-sports.io/games?date='+T[0],{'x-apisports-key':K});c=C.Counter()
for x in j.get('response',[]):c[(x['league']['id'],x['country']['name'],x['league']['name'],x['status']['short'])]+=1
print('MAC BAS',len(j.get('response',[])),j.get('errors'),[(k,v) for k,v in c.items() if p.search(k[2]+k[1])])
for s in('football','basketball','tennis'):
    j=al(f'https://sportscore.com/api/v1/fixtures/?sport={s}&date={T[0]}&limit=500')
    L=next((v for v in j.values() if isinstance(v,list)),[]);c=C.Counter()
    print('MAC SS',s,list(j)[:8],len(L),json.dumps(L[0])[:900] if L else str(j)[:300])
    for x in L:
        q=x.get('competition') or x.get('league') or x.get('tournament') or '';q=q.get('name') if isinstance(q,dict) else q;c[str(q)+'|'+str(x.get('status'))]+=1
    print('MAC  ',[(k,v) for k,v in c.items() if s=='tennis' or p.search(k)][:150])
