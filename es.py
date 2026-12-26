import os,json,gzip,base64,urllib.request,time
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    time.sleep(.3)
    try:
        s=urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read();return json.loads(s) if s else None
    except Exception as x:return None
O={}
def ozet(ad,y):
    j=al(y);O[ad]=j;print('MAC',ad,y,len(json.dumps(j)) if j else 'yok',list(j)[:8] if j else '')
for s in('best-players','lineups','graph','shotmap','streaks','form','duel','win-probability','average-positions','managers','incidents','weather','votes','highlights'):ozet('fut_'+s,'match/16541571/'+s)
L={s:(al(y) or {}).get('events',[]) for s,y in dict(bas='basketball/matches/live',ten='tennis/events/live',vol='volleyball/matches/live',hok='ice-hockey/matches/live',hen='handball/matches/live').items()}
nb=al('basketball/team/3427/matches/previous/0');nb=(nb or {}).get('events',[]);nh=(al('ice-hockey/team/3699/matches/previous/0') or {}).get('events',[])
print('MAC canli',{a:len(b) for a,b in L.items()},'nba',[(e['id'],e['homeTeam']['name']) for e in nb[-1:]],'nhl',[(e['id'],e['homeTeam']['name']) for e in nh[-1:]])
T=[('bas',L['bas'][0]['id'])] if L['bas'] else []
if nb:T.append(('nba',nb[-1]['id']))
if nh:T.append(('nhl',nh[-1]['id']))
if L['vol']:T.append(('vol',L['vol'][0]['id']))
P=dict(bas='basketball',nba='basketball',nhl='ice-hockey',vol='volleyball')
for a,i in T:
    for s in('lineups','graph','shotmap','best-players','streaks','form','duel','incidents','statistics','win-probability'):ozet(a+'_'+s,f'{P[a]}/match/{i}/{s}')
if L['ten']:
    i=L['ten'][0]['id']
    for s in('point-by-point','power','streaks','form','duel','tennis-power','graph','votes'):ozet('ten_'+s,f'tennis/event/{i}/{s}')
def kes(x,d=0):
    if isinstance(x,list):return [kes(y,d+1) for y in x[:3]]
    if isinstance(x,dict):return {a:kes(b,d+1) for a,b in x.items() if a not in('fieldTranslations','teamColors','sport','country','playerColor','goalkeeperColor','proposedMarketValueRaw')}
    return x
b=base64.b64encode(gzip.compress(json.dumps(kes(O)).encode())).decode()
for i in range(0,len(b),3000):print('MAC RES',i//3000,b[i:i+3000])
