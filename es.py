import json,os,urllib.request as U
def g(u,h={}):
    return json.load(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app',**h}),timeout=40))
for d in('2026-12-24','2026-12-26'):
    j=g('https://v3.football.api-sports.io/fixtures?date='+d,{'x-apisports-key':os.environ.get('FUTBOL_KEY','')})
    for x in j['response']:
        n=x['teams']['home']['name']+' - '+x['teams']['away']['name']
        if 'tesalat' in n or 'elecom Eg' in n or (x['league']['country']=='Egypt' and 'Nasr' in n):print('MAC AF',x['fixture']['date'],x['fixture']['status'],x['league']['name'],n,x['goals'],x['score']['fulltime'])
    j=g('https://sportscore.com/api/v1/fixtures/?sport=football&date=%s&limit=500'%d)
    for x in j.get('matches',[]):
        if any(k in x['home']+x['away'] for k in('tesalat','Telecom Eg','Nasr')):print('MAC SS',d,x['home'],x['away'],x['home_score'],x['away_score'],x['status'],x['time'],x['competition'])
j=g('https://sportscore.com/api/v1/fixtures/?sport=football&date=2026-12-25&limit=500')
C={}
for x in j['matches']:C.setdefault((x['home'],x['away']),[]).append((x['status'],x['time'],x['home_score'],x['away_score']))
for k,v in C.items():
    if len(v)>1:print('MAC CIFT',k,v)
print('MAC toplam',len(j['matches']))
