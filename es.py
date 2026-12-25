import json,urllib.request as U,datetime as d,time
g=str(d.date.today())
def al(u):
    return json.loads(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app','origin':'https://matchxray.app'}),timeout=40).read())
for s in('tennis','basketball'):
    j=al(f'https://sportscore.com/api/v1/fixtures/?sport={s}&date={g}&limit=500');L=[x for x in j['matches'] if x['status']!='upcoming'][:5]
    for x in L:
        m=al(f"https://sportscore.com/api/widget/match/?sport={s}&slug={x['url'].strip('/').split('/')[-1]}")['match'];print('MAC',s,m['home'],m['away'],m['status'],m['status_text'],m['home_score'],m['away_score'],json.dumps({k:m[k] for k in m if k not in('home_logo','away_logo','competition_logo','country_logo')})[600:1900]);time.sleep(1)
for u in('widget/live/?sport=tennis','widget/live/?sport=basketball','v1/live/?sport=tennis','widget/fixtures/?sport=tennis&date='+g,'widget/matches/?sport=tennis'):
    try:
        r=U.urlopen(U.Request('https://sportscore.com/api/'+u,headers={'user-agent':'matchxray.app','origin':'https://matchxray.app'}),timeout=30);print('MAC U',u,r.status,r.headers.get('access-control-allow-origin'),r.read()[:300])
    except Exception as e:print('MAC U',u,e)
    time.sleep(1)
r=U.urlopen(U.Request(f'https://sportscore.com/api/v1/fixtures/?sport=tennis&date={g}&limit=500',headers={'origin':'https://matchxray.app'}),timeout=30);print('MAC H',dict(r.headers))
