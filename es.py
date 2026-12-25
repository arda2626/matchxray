import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})

P=lambda *a:print('MAC',*a)
j=json.loads(al('https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete?region=us&lang=en&contentorigin=espn&isqualified=false&page=1&limit=200&sort=offensive.avgPoints:desc'))
P(j['pagination'],[(c['name'],c.get('names')) for c in j['categories']]);a=j['athletes'][0];P(len(j['athletes']),{k:v for k,v in a['athlete'].items() if 'team' in k.lower() or k in('id','displayName','shortName','status','position')});P(json.dumps(a['categories'])[:1500]);P(j.get('currentSeason',{}) and str(j.get('requestedSeason'))[:300])
