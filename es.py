import json,urllib.request as U,time,gzip,base64
o={}
def g(u):
    time.sleep(1.2)
    try:r=U.urlopen(U.Request('https://sportscore.com'+u,headers={'user-agent':'matchxray.app'}),timeout=40).read().decode();o[u]=r;return json.loads(r)
    except Exception as e:return {}
def al(sp,q,h=None):
    r=g(f'/api/widget/match/?sport={sp}&{q}');m=r.get('match')
    if not m:return
    for k in(m['home_slug'],m['away_slug']):g(f'/api/widget/team/?sport={sp}&slug={k}&limit=12')
    g(f"/api/v1/h2h/?sport={sp}&team1={m['home_slug']}&team2={m['away_slug']}")
    if sp!='tennis':
        g(f"/api/widget/standings/?sport={sp}&slug={m['competition_slug']}");g(f"/api/widget/{'leaders' if sp=='basketball' else 'topscorers'}/?sport={sp}&slug={m['competition_slug']}")
al('basketball','slug=zhejiang-guangsha-lions-vs-shenzhen-leopards');al('football','id=l5ergphko7w7r8k')
t=[x for x in g('/api/v1/fixtures/?sport=tennis&date=2026-12-25&limit=500')['matches'] if x['competition'].startswith('M15') and 'oubles' not in x['competition']][0];al('tennis','slug='+t['url'].strip('/').split('/')[-1])
b=base64.b64encode(gzip.compress(json.dumps(o).encode())).decode()
for i in range(0,len(b),3000):print('MACZ',b[i:i+3000])
