import json,os,urllib.request as U
def g(u,h={}):
    return json.load(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app',**h}),timeout=40))
j=g('https://sportscore.com/api/v1/fixtures/?sport=football&date=2026-12-25&limit=500')
for x in j.get('matches',[]):
    s=json.dumps(x,ensure_ascii=False)
    if any(k in s for k in('Dhaka W','Bangladesh P','Nasr','Itesalat','Telecom','Bangla')):print('MAC SS',s[:600])
try:
    j=g('https://v3.football.api-sports.io/fixtures?date=2026-12-25',{'x-apisports-key':os.environ.get('FUTBOL_KEY','')})
    print('MAC',j.get('errors'),len(j['response']))
    for x in j['response']:
        n=x['teams']['home']['name']+' - '+x['teams']['away']['name']
        if x['league']['country']=='Bangladesh' or any(k in n for k in('Itesalat','Dhaka')):print('MAC AF',x['fixture']['date'],x['fixture']['status'],x['league']['name'],n,x['goals'])
except Exception as e:print('MAC',e)
