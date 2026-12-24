import json,urllib.request as U,collections as C,time
def g(u):
    time.sleep(2.5)
    try:return json.load(U.urlopen(U.Request('https://sportscore.com'+u,headers={'User-Agent':'matchxray.app'}),timeout=40))
    except Exception as e:return {'err':str(e)}
A=[]
for d in('2026-12-23','2026-12-24'):A+=g(f'/api/v1/fixtures/?sport=football&date={d}&limit=500').get('matches',[])
ok=[x for x in A if x['status'] in('finished','live') and 'U18' not in x['home'] and 'U21' not in x['home']]
L=C.Counter();T=C.Counter();n=0;ns=0
for x in [x for x in ok if x['status']=='live'][:16]+[x for x in ok if x['status']=='finished'][-6:]:
    i=x['url'].split('/')[-2];m=g(f'/api/widget/match/?sport=football&id={i}').get('match')
    if not m:continue
    n+=1;s=m.get('stats') or [];ns+=bool(s)
    for q in s:L[q['label']]+=1
    for q in m.get('incidents') or []:T[(q['type'],q.get('type_id'))]+=1
    if 1:print(x['status_text'],x['live_minute'],x['competition'],x['home'],[ (q['label'],q['home'],q['away']) for q in s],len(m.get('incidents') or []),bool((m.get('lineups') or {}).get('home_xi')))
print(n,ns,L,T)
for s in('iran-pro-league','thai-league-1','turkish-cup','egyptian-division-2'):
    j=g(f'/api/widget/standings/?sport=football&slug={s}');print(s,json.dumps(j)[:900])
j=g('/api/widget/team/?sport=football&slug=zob-ahan&limit=12');print({k:(v if not isinstance(v,(list,dict)) else type(v).__name__+str(len(v))) for k,v in j.items()});print([(x['time'][:10],x['competition'],x['home'],x['home_score'],x['away_score'],x['away'],x['status']) for x in j.get('matches',[])][:14])
j=g('/api/widget/tracker/?sport=football&id='+[x for x in ok if x['status']=='live'][0]['url'].split('/')[-2]);print(json.dumps(j)[:1800])
