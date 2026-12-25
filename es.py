import json,os,urllib.request as U,collections
K=os.environ['HIGHLIGHT_KEY'].strip()
def g(p):
    try:
        r=U.urlopen(U.Request('https://sports.highlightly.net/'+p,headers={'x-rapidapi-key':K}),timeout=40);j=json.loads(r.read());print('MAC',p,r.headers.get('x-ratelimit-requests-remaining'),j.get('pagination'));return j['data']
    except U.HTTPError as e:print('MAC HATA',p,e.code,e.read()[:300]);return []
n=lambda i:(i-784)/851
for p in('hockey/matches?date=2026-12-24','volleyball/matches?date=2026-12-23','basketball/matches?date=2026-12-25','rugby/matches?date=2026-12-27','hockey/matches?leagueId=30569&season=2026&offset=300'):
    d=g(p);print('MAC tarih',sorted({x['date'][:13] for x in d})[:2],sorted({x['date'][:13] for x in d})[-2:]);s=set()
    if 'basket' in p or 'rugby' in p:print('MAC lig',collections.Counter((x['country']['name'],x['country']['code'],x['league']['name'],n(x['league']['id'])) for x in d))
    for x in d:
        q=x['state']['description']
        if q in s:continue
        s.add(q);print('MAC',q,x['date'],n(x['id']),x['league']['name'],n(x['league']['id']),n(x['homeTeam']['id']),x['homeTeam']['name'],n(x['awayTeam']['id']),x['awayTeam']['name'],x['state'].get('score'))
