import os,json,urllib.request as U,datetime as D,collections as C,time
K=os.environ.get('FUTBOL_KEY','')
def al(y):
    r=U.urlopen(U.Request('https://v1.volleyball.api-sports.io/'+y,headers={'x-apisports-key':K}),timeout=40);j=json.load(r);print('MAC',y,'hata',j.get('errors'),'adet',j.get('results'),'kalan',r.headers.get('x-ratelimit-requests-remaining'));time.sleep(6.5);return j.get('response') or []
try:
    b=D.datetime.utcnow().date();T=al('games?date='+str(b+D.timedelta(days=1)));B=al('games?date='+str(b));
    for x in T+B:print('MAC g',x['id'],x['date'],x['status']['short'],x['country']['name'],x['country']['code'],x['league']['name'],x['teams']['home']['name'],'-',x['teams']['away']['name'],x['scores'])
    for x in T[:3]+B[:2]:
        o=al('odds?game=%d'%x['id'])
        for q in o[:1]:
            print('MAC  bk',len(q['bookmakers']),[ (z['name'],[(v['value'],v['odd']) for v in z['values']][:4]) for z in q['bookmakers'][0]['bets']][:5])
    x=T[0];h=al('games/h2h?h2h=%d-%d'%(x['teams']['home']['id'],x['teams']['away']['id']));print('MAC h2h',[(q['date'][:10],q['league']['season'],q['scores']) for q in h][-6:])
    al('standings?league=%d&season=2026'%x['league']['id']);al('teams/statistics?league=%d&season=2026&team=%d'%(x['league']['id'],x['teams']['home']['id']))
except Exception as e:print('MAC hata',repr(e)[:200])
for u in('https://sportscore.com/api/widget/matches/?sport=volleyball','https://sportscore.com/api/v1/fixtures/?sport=volleyball','https://sportscore.com/volleyball/'):
    try:
        r=U.urlopen(U.Request(u,headers={'user-agent':'Mozilla/5.0','accept':'application/json'}),timeout=30);t=r.read().decode('utf8','ignore');print('MAC ss',r.status,u,len(t),t[:400].replace('\n',' '))
    except Exception as e:print('MAC ss',u,repr(e)[:120])
