import json,urllib.request as U,datetime as d,collections as C,time
g=d.date.today()
def al(u):
    for i in range(3):
        try:return json.loads(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app'}),timeout=40).read())
        except Exception as e:h=str(e)[:90];time.sleep(3)
    return {'HATA':h}
for s,G in(('basketball',(-1,0,1)),('tennis',(-1,0,1)),('football',(-1,1))):
  for k in G:
    t=str(g+d.timedelta(k));j=al(f'https://sportscore.com/api/v1/fixtures/?sport={s}&date={t}&limit=500');L=j.get('matches',[]);c=C.Counter((x['competition'],x['status'],x['home_score'] is not None) for x in L)
    print('MAC',s,t,j.get('count'),len(L),j.get('HATA'),[(*a,b) for a,b in c.items() if s!='football' or any(w in a[0] for w in('Friend','niversity','Indian'))]);time.sleep(2)
    if s!='football':
        f=[x for x in L if x['status'] in('live','finished')][:2]
        for x in f:print('MAC ORNEK',{a:x[a] for a in x if 'logo' not in a})
j=al('https://sportscore.com/api/v1/fixtures/?sport=tennis&date='+str(g));x=[x for x in j['matches'] if 'Bali' in x['competition']];print('MAC BALI',[(m['home'],m['away'],m['time'],m['status'],m['home_score'],m['away_score'],m['url']) for m in x])
sl=x[0]['url'].strip('/').split('/')[-1] if x else ''
for u in(f'https://sportscore.com/api/widget/match/?sport=tennis&slug={sl}',f'https://sportscore.com/api/v1/match/?sport=tennis&slug={sl}'):print('MAC W',u,json.dumps(al(u))[:900])
j=al('https://sportscore.com/api/v1/fixtures/?sport=football&date='+str(g)+'&limit=500')
for m in j['matches']:
    if 'International' in m['competition'] or 'Japanese' in m['competition'] or 'Indian' in m['competition']:print('MAC F',m['competition'],m['home'],m['away'],m['time'],m['status'],m['home_score'],m['away_score'],m['url'],m.get('country'))
