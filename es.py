import os,json,gzip,base64,urllib.request
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    try:return json.loads(urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read())
    except Exception as x:return {'hata':str(x)[:200]}
D={}
for s,y in dict(fut='matches/live',bas='basketball/matches/live',ten='tennis/events/live',vol='volleyball/matches/live',hok='ice-hockey/matches/live',hen='handball/matches/live').items():
    E=al(y).get('events',[]);D[s]=E
def kes(e):
    e=dict(e)
    for t in('homeTeam','awayTeam'):e[t]={a:e[t].get(a) for a in('id','name','shortName','nameCode','slug','country','gender','type')}
    e['tournament']={'n':e['tournament'].get('name'),'u':e['tournament'].get('uniqueTournament',{}).get('id'),'c':e['tournament'].get('category',{}).get('name')}
    e.pop('season',None);return e
O={s:[kes(e) for e in E] for s,E in D.items()}
F=sorted(D['fut'],key=lambda e:-(e['tournament'].get('priority') or 0))
O['st_fut']=al('match/%d/statistics'%F[0]['id']) if F else 0
O['in_fut']=al('match/%d/incidents'%F[0]['id']) if F else 0
for s,p in(('bas','basketball/match'),('ten','tennis/event')):
    if D[s]:O['st_'+s]=al('%s/%d/statistics'%(p,D[s][0]['id']))
b=base64.b64encode(gzip.compress(json.dumps(O).encode())).decode()
for i in range(0,len(b),3000):print('MAC RES',i//3000,b[i:i+3000])
