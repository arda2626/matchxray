import json,urllib.request,time
def al(q):
    try:
        j=json.loads(urllib.request.urlopen(urllib.request.Request('https://sportscore.com/api/v1/fixtures/?'+q,headers={'user-agent':'matchxray.app'}),timeout=40).read());m=j.get('matches') or [];return {k:v for k,v in j.items() if k!='matches'},len(m),(m[0]['time'],m[0]['home'],m[-1]['time'],m[-1]['home']) if m else 0,any('verton' in x['home'] for x in m)
    except Exception as x:return str(x)[:120]
for q in('limit=500&sport=football&date=2026-12-26','limit=500&offset=500&sport=football&date=2026-12-26','limit=500&page=2&sport=football&date=2026-12-26','limit=1000&sport=football&date=2026-12-26','limit=500&sport=football&date=2026-12-26&status=upcoming','limit=500&sport=football&date=2026-12-26&competition=premier-league'):
    print('MAC',q,json.dumps(al(q),ensure_ascii=False)[:420],flush=True);time.sleep(2)
