import json,urllib.request,os
T='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    try:return json.loads(urllib.request.urlopen(urllib.request.Request(T+y,headers={'x-api-market-key':os.environ['ALLSPORTS_KEY'],'user-agent':'Mozilla/5.0'}),timeout=30).read())
    except Exception as x:return {'h':str(x)}
for q in('stings','STINGS%20Aichi','Osaka%20Sakai','Sakai%20Blazers'):
    r=al('volleyball/search/'+q);print('MAC',q,json.dumps([(x.get('entity',x).get('name'),x.get('entity',x).get('id'),x.get('type')) for x in r.get('results',[])][:6],ensure_ascii=False))
    for x in r.get('results',[])[:3]:
        if x.get('type')=='team':
            i=x['entity']['id'];v=al(f'volleyball/team/{i}/matches/previous/0');print('MAC   ',i,[(e['homeTeam']['name'],e['awayTeam']['name'],e['startTimestamp'],e['status']['type'],e.get('homeScore',{}).get('current'),e.get('awayScore',{}).get('current')) for e in v.get('events',[])[-3:]])
