import json,urllib.request as U,collections
def g(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30))
    except Exception as e:return {'err':str(e)}
B='https://site.api.espn.com/apis/site/v2/sports/'
j=g(B+'soccer/eng.1/scoreboard?dates=20261220')
for e in j['events'][:4]:
    c=e['competitions'][0];print('MAC',e['name'],[(x['homeAway'],x['score'],x['team']['id'],x.get('linescores')) for x in c['competitors']]);print('MAC',[(d['type']['text'],d['clock'],d['team']['id'],d.get('ownGoal')) for d in c.get('details',[]) if d.get('scoringPlay')])
s=g(B+'soccer/eng.1/summary?event='+e['id']);C=s['commentary'];print('MAC',json.dumps(C[5])[:900])
print('MAC',collections.Counter((x.get('play') or {}).get('type',{}).get('type') or (x.get('play') or {}).get('type',{}).get('text') for x in C))
for t in('Corner','Attempt','Goal'):
    x=next((x for x in C if x['text'].startswith(t)),None);print('MAC',json.dumps(x)[:700])
print('MAC tur',[(x.get('play') or {}).get('type',{}).get('text') for x in g(B+'soccer/tur.1/summary?event='+g(B+'soccer/tur.1/scoreboard?dates=20261220')['events'][0]['id']).get('commentary',[])][:25])
j=g(B+'basketball/nba/scoreboard?dates=20261223');print('MAC',[(x['homeAway'],x['score'],x.get('linescores')) for x in j['events'][0]['competitions'][0]['competitors']])
