import json,urllib.request,os,time
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app',**h}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev';T='https://prod.api.market/api/v1/recodex/allsportsapi/api/';K={'x-api-market-key':os.environ['ALLSPORTS_KEY']}
B=al('https://matchxray.app/bildir.json');n=time.time()*1000
import datetime
for y,s in(('matches/live','fut'),('basketball/matches/live','bas'),('volleyball/matches/live','vol')):
    j=al(T+y,K).get('events',[]);print('MAC kaynak',s,len(j))
    if s=='fut':
        print('MAC',[ (e['homeTeam']['name'],e['id']) for e in j if (e.get('tournament',{}).get('uniqueTournament') or {}).get('userCount',0)>200000][:20])
c=al(A+'/canli');M=c.get('m',{});print('MAC servis',len(M),c.get('n'),c.get('h'))
C=[m for m in B['M']+(B.get('AZ') or []) if 0<n-datetime.datetime.fromisoformat(m[4].replace('Z','+00:00')).timestamp()*1000<110*6e4]
yok=[m[0] for m in C if m[0] not in M];print('MAC oynanan',len(C),'servisten yok',len(yok),yok[:60])
for i in ['AVLLEE','pg-PJPG','vb-ZRTIGK']+[m[0] for m in C[:6]]:
    d=al(A+'/detay?m='+i);a=al(A+'/ayrinti?m='+i);print('MAC',i,json.dumps(M.get(i))[:160],len(d.get('l') or []),[b[0] for b in d.get('b') or []],{k:(len(v) if hasattr(v,'__len__') else v) for k,v in a.items()})
