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

import urllib.parse as U
for u in('https://sports.core.api.espn.com/v2/sports/basketball/leagues/nba/events/401910190/competitions/401910190/plays?limit=800&page=1',):
    j=json.loads(al('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261225'));e=[x for x in j['events'] if 'NY' in x['shortName']][0]['id'];u=u.replace('401910190',e)
    d=al(u);print('MAC doğrudan',len(d),d[:200]);r=al('https://matchxray-api.ardarn26.workers.dev/kaynak?u='+U.quote(u,safe=''),{'origin':'https://matchxray.app'});print('MAC yol',len(r),r[:300])
for d_ in('2026-12-25','2026-12-26'):
    L=json.loads(al(f'https://sportscore.com/api/v1/fixtures/?sport=basketball&date={d_}&limit=500&src=matchxray.app')).get('matches',[]);C={}
    for m in L:C[m.get('competition','')]=C.get(m.get('competition',''),0)+1
    print('MAC lig',d_,len(L),C);print('MAC tr',[(m['home'],m['away'],m['competition'],m['time'],m['status']) for m in L if any(k in (m['competition']+m['home']+m['away']).lower() for k in('turk','tbl','tkbl','tb2l','basketbol'))][:14])
