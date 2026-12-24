import os,json,urllib.request as U,datetime as D,collections as C,time
K=os.environ.get('FUTBOL_KEY','')
def al(s,y):
    try:
        r=U.urlopen(U.Request('https://v1.%s.api-sports.io/'%s+y,headers={'x-apisports-key':K}),timeout=40);j=json.load(r);print('MAC',s,y,'hata',j.get('errors'),'adet',j.get('results'),'kalan',r.headers.get('x-ratelimit-requests-remaining'));time.sleep(6.5);return j.get('response') or []
    except Exception as e:print('MAC hata',s,y,repr(e)[:100]);return []
def ge(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'user-agent':'Mozilla/5.0'}),timeout=30))
    except Exception as e:print('MAC hata',u,repr(e)[:100]);return {}
for y in('fights?date=2026-12-24','fights?season=2026','fights?date=2026-12-25'):
    l=al('mma',y)
    if l:print('MAC ',json.dumps(l[-1])[:900])
for y in('races?season=2026&type=Race','races?next=3','races?season=2027&type=Race','rankings/drivers?season=2026'):
    l=al('formula-1',y)
    if l:print('MAC ',json.dumps(l[0])[:900])
for s in('rugby','afl','baseball','handball'):
    l=al(s,'games?date=2026-12-23')
    if s=='afl':al(s,'games?season=2026&league=1')
    if s=='rugby':
        q=al(s,'leagues');print('MAC ',len(q),[ (x['name'],x['country']['name']) for x in q][:12])
        l=al(s,'games?league=16&season=2024')
        if l:print('MAC ',json.dumps(l[0])[:900])
for g in('20261219','20261226-20270131'):
    j=ge('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?dates='+g)
    for e in(j.get('events') or [])[:4]:
        print('MAC ufc',e['date'],e['name'],len(e['competitions']),json.dumps(e['competitions'][-1])[:1500])
j=ge('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard');print('MAC ufccal',json.dumps(j.get('leagues',[{}])[0].get('calendar'))[:900])
for y in('2026','2027'):
    j=ge('https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard?dates='+y)
    ev=j.get('events') or [];print('MAC f1',y,len(ev),[(e['date'],e['name'],len(e['competitions'])) for e in ev][-3:])
    if ev:
        c=ev[-1]['competitions'];print('MAC ',json.dumps(c[-1])[:1500]);print('MAC ',[(q.get('type'),q.get('date')) for q in c])
j=ge('https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard');print('MAC f1cal',json.dumps(j.get('leagues',[{}])[0].get('calendar'))[:1500])
j=ge('https://site.api.espn.com/apis/v2/sports/racing/f1/standings');print('MAC f1st',json.dumps(j)[:1800])
for u in('rugby/scoreboard','australian-football/afl/scoreboard?dates=2027','baseball/mlb/scoreboard?dates=20270401'):
    j=ge('https://site.api.espn.com/apis/site/v2/sports/'+u);print('MAC',u,len(j.get('events') or []))
