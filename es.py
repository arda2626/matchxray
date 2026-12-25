import json,os,urllib.request as U
def g(u,h={}):
    return json.load(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app',**h}),timeout=40))
j=g('https://sportscore.com/api/v1/fixtures/?sport=basketball&date=2026-12-25&limit=500')
for x in j['matches']:
    if 'Shenzhen' in x['home']+x['away'] or 'Zhejiang' in x['home']+x['away']:
        print('MAC F',json.dumps(x)[:1500]);s=str(x['url']).strip('/').split('/')[-1]
        try:
            r=g('https://sportscore.com/api/widget/match/?sport=basketball&slug='+s);print('MAC W',s,json.dumps(r)[:3500])
        except Exception as e:print('MAC',e)
try:
    r=g('https://v1.basketball.api-sports.io/games?date=2026-12-25',{'x-apisports-key':os.environ['FUTBOL_KEY']});print('MAC',r.get('errors'),len(r['response']))
    for x in r['response']:
        if x['country']['name']=='China':print('MAC A',json.dumps(x)[:900])
except Exception as e:print('MAC',e)
