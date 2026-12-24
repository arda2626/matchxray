import os,json,urllib.request as U,datetime as D,collections as C
K=os.environ.get('FUTBOL_KEY','');print('MAC anahtar',bool(K))
def al(y):
    r=U.urlopen(U.Request('https://v1.volleyball.api-sports.io/'+y,headers={'x-apisports-key':K}),timeout=40);j=json.load(r);print('MAC',y,'hata',j.get('errors'),'adet',j.get('results'),'kalan',r.headers.get('x-ratelimit-requests-remaining'));return j.get('response') or []
try:
    b=D.datetime.utcnow().date()
    for g in(-1,0,1,2,3,7):
        l=al('games?date='+str(b+D.timedelta(days=g))+'&timezone=UTC');c=C.Counter((x['country']['name'],x['league']['name'],x['league']['id'],x['league']['season']) for x in l)
        for k,n in c.most_common(45):print('MAC  ',g,n,*k)
        if l and g==-1:print('MAC ornek',json.dumps(l[0])[:900])
    L=al('leagues');print('MAC lig',len(L))
    print('MAC ornek lig',json.dumps(L[0])[:500])
    al('games?league='+str(L[0]['id'])+'&season=2026')
except Exception as e:print('MAC hata',repr(e)[:200])
