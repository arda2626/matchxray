import json,urllib.request,os
T='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    try:return json.loads(urllib.request.urlopen(urllib.request.Request(T+y,headers={'x-api-market-key':os.environ['ALLSPORTS_KEY'],'user-agent':'Mozilla/5.0'}),timeout=30).read())
    except Exception as x:return {'h':str(x)}
E=al('matches/live').get('events',[]);E=[e for e in E if e.get('status',{}).get('code')==7];E.sort(key=lambda e:-((e.get('tournament',{}).get('uniqueTournament') or {}).get('userCount') or 0));n=0
for e in E[:14]:
    for i in al('match/%d/incidents'%e['id']).get('incidents',[]):
        t=i.get('incidentType')
        if t=='varDecision' or t=='substitution' and (i.get('injury') or n<2):n+=1;print('MAC',e['homeTeam']['name'],json.dumps({k:(v.get('shortName') if isinstance(v,dict) else v) for k,v in i.items()},ensure_ascii=False)[:420])
