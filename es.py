import json,os,urllib.request as U,urllib.error,collections
K=os.environ.get('HIGHLIGHT_KEY','').strip();print('MAC anahtar var',bool(K),len(K))
def g(p):
    try:
        r=U.urlopen(U.Request('https://sports.highlightly.net/'+p,headers={'x-rapidapi-key':K,'user-agent':'matchxray.app'}),timeout=60);h={k:v for k,v in r.headers.items() if 'limit' in k.lower()};return json.loads(r.read()),h
    except urllib.error.HTTPError as e:return {'hata':e.code,'g':e.read().decode()[:300]},{}
for s in('hockey','volleyball','handball'):
    for d in('2026-12-25','2026-12-27'):
        j,h=g(f'{s}/matches?date={d}&limit=100');L=j.get('data',[]);print('MAC',s,d,len(L),j.get('pagination'),j.get('plan'),h,j.get('hata'),j.get('g'))
        c=collections.Counter(x['country']['name']+' | '+x['league']['name']+' #'+str(x['league']['id']) for x in L);print('MAC',c.most_common(70))
        f=[x for x in L if 'inished' in x['state']['description']][:1]+L[:1]
        for x in f:print('MAC ORN',json.dumps(x,ensure_ascii=False)[:900])
