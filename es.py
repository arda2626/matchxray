import json,urllib.request as U,time
def g(u):
    time.sleep(1.2);return json.loads(U.urlopen(U.Request('https://sportscore.com'+u,headers={'user-agent':'matchxray.app'}),timeout=40).read())
for sp in('basketball','tennis','football'):
    M=g(f'/api/v1/fixtures/?sport={sp}&date=2026-12-25&limit=500')['matches'];import collections
    n=collections.Counter()
    for x in M[:16 if sp!='football' else 1]:
        s=x['url'].strip('/').split('/')[-1]
        if sp!='football':
            m=g(f'/api/widget/match/?sport={sp}&slug={s}')['match'];n[(('P' if m.get('periods') else '')+('S' if m.get('stats') else '')+('B' if m.get('box_score') else ''))]+=1
            if m.get('stats') and len(m['stats'])<6:print('MAC lab',[a['label'] for a in m['stats']])
        try:
            h=g(f"/api/v1/h2h/?sport={sp}&team1={x['home_slug']}&team2={x['away_slug']}");n['h2h' if h['summary']['meetings'] else 'h0']+=1
        except Exception as e:n['hh']+=1
    print('MAC',sp,dict(n))
x=next(x for x in M if x['competition']=='Iran Pro League');print('MAC',x['competition_slug'])
r=g('/api/widget/leaders/?sport=basketball&slug=chinese-basketball-association');print('MAC',[(c['key'],c['label']) for c in r['categories']])
