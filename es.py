import json,os,urllib.request as U,collections
K=os.environ.get('HIGHLIGHT_KEY','').strip();print('MAC anahtar',bool(K),len(K))
def g(p):
    try:
        r=U.urlopen(U.Request('https://sports.highlightly.net/'+p,headers={'x-rapidapi-key':K,'user-agent':'matchxray.app'}),timeout=40);j=json.loads(r.read());print('MAC kota',{k:v for k,v in r.headers.items() if 'limit' in k.lower() or 'remain' in k.lower()});return j
    except U.HTTPError as e:print('MAC HATA',p,e.code,e.read()[:300]);return {}
    except Exception as e:print('MAC HATA',p,repr(e)[:200]);return {}
for p in('hockey/matches?date=2026-12-26','volleyball/matches?date=2026-12-26','handball/matches?date=2026-12-26','hockey/matches?date=2026-12-24'):
    j=g(p);d=j.get('data',[]) if isinstance(j,dict) else j
    print('MAC',p,len(d),j.get('pagination'),j.get('plan'))
    print('MAC lig',dict(collections.Counter((x['country']['name'],x['league']['name'],x['league']['id']) for x in d)))
    print('MAC durum',dict(collections.Counter(x['state']['description'] for x in d)))
    if d:print('MAC ornek',json.dumps(d[0],ensure_ascii=False)[:900])
