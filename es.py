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

import time,datetime as D,threading
W=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()
j=json.loads(al('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261225'));e=[x for x in j['events'] if 'NY' in x['shortName']][0]['id']
C=f'https://sports.core.api.espn.com/v2/sports/basketball/leagues/nba/events/{e}/competitions/{e}/plays?limit=25&page='
ilk={};pc=json.loads(al(C+'1'))['pageCount']
for i in range(28):
    t=time.time()
    def k(ad,f):
        try:
            for id_,w in f():
                ilk.setdefault((id_,w),{}).setdefault(ad,time.time())
        except Exception as x:print('MAC h',ad,str(x)[:80])
    k('core',lambda:[(p['id'],p['wallclock']) for q in(pc,) for p in json.loads(al(C+str(q)))['items']]);
    k('ozet',lambda:[(p['id'],p['wallclock']) for p in json.loads(al('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+e))['plays'][-25:]])
    k('cdn',lambda:[(p['id'],p['wallclock']) for p in json.loads(al(f'https://cdn.espn.com/core/nba/playbyplay?xhr=1&gameId={e}'))['gamepackageJSON']['plays'][-25:]])
    if i%8==7:
        try:pc=json.loads(al(C+'1'))['pageCount']
        except Exception:pass
    time.sleep(max(0,3-(time.time()-t)))
for (a,w),v in sorted(ilk.items(),key=lambda x:x[0][1])[-14:]:print('MAC gec',a[-3:],{q:round(z-W(w)) for q,z in v.items()})
print('MAC simdi',D.datetime.utcnow())
