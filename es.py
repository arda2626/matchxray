import json,urllib.request as U,time
n=[0]
def g(u):
    time.sleep(2.1);n[0]+=1
    try:return json.loads(U.urlopen(U.Request('https://www.thesportsdb.com/api/v1/json/123/'+u,headers={'user-agent':'matchxray.app'}),timeout=40).read() or b'{}')
    except Exception as e:return {'hata':repr(e)[:80]}
A={}
for s in('Ice Hockey','Volleyball','Handball'):
    for c in('Russia','Sweden','Finland','Germany','Switzerland','Turkey','France','Poland','Denmark','Spain','Italy','Serbia','Czech%20Republic'):
        j=g('search_all_leagues.php?c=%s&s=%s'%(c,s.replace(' ','%20')))
        for x in j.get('countries') or j.get('countrys') or []:A[x['idLeague']]=(s,x['strLeague'])
print('MAC lig',len(A),A)
for i,(s,l) in list(A.items())[:45]:
    e=(g('eventsnextleague.php?id='+i).get('events') or []);d=g(f'eventsday.php?d=2026-12-27&l={i}').get('events') or [];p=g('eventspastleague.php?id='+i).get('events') or []
    print('MAC',s,'|',l,'| sonraki',len(e),(e[0]['dateEvent'],e[0]['strEvent']) if e else '','| 27 Ara',len(d),'| geçmiş',len(p),p[0]['dateEvent'] if p else '')
print('MAC istek',n)
