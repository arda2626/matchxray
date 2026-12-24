import os,json,urllib.request as U
def ge(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'user-agent':'Mozilla/5.0'}),timeout=30))
    except Exception as e:print('MAC hata',u,repr(e)[:100]);return {}
j=ge('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?dates=20261201-20261224')
for e in(j.get('events') or [])[-1:]:
    c=e['competitions'][-1];print('MAC son',e['name'],e['id'],e['date'],len(e['competitions']),json.dumps(c['status']),[(x['athlete']['displayName'],x.get('winner'),x.get('records')) for x in c['competitors']],json.dumps(c.get('details'))[:500],c.get('format'))
    print('MAC kartlar',[(c['date'],c['type'],c['status']['type']['name'],[x.get('winner') for x in c['competitors']]) for c in e['competitions']])
j=ge('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?dates=20270110-20270320')
print('MAC say',len(j.get('events') or []),[len(e['competitions']) for e in j['events']])
e=j['events'][0]
for c in e['competitions'][-3:]:
    o=ge('https://sports.core.api.espn.com/v2/sports/mma/leagues/ufc/events/%s/competitions/%s/odds'%(e['id'],c['id']));print('MAC odds',json.dumps(o)[:900])
