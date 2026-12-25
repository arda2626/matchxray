import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})

P=lambda *a:print('MAC',*a)
for s in('basketball/nba','basketball/nba-development','basketball/nbl','basketball/mens-college-basketball','basketball/wnba','hockey/nhl','football/nfl'):
    j=al(f'https://site.api.espn.com/apis/site/v2/sports/{s}/scoreboard')
    try:
        E=json.loads(j)['events'];P(s,len(E),[(e['shortName'],e['date'],e['status'].get('displayClock'),e['status'].get('period'),e['status']['type']['shortDetail']) for e in E][:4])
    except Exception as x:P(s,str(x)[:80],j[:80])
for sp in('basketball','ice-hockey','hockey','handball','volleyball'):
    j=al(f'https://sportscore.com/api/widget/matches/?sport={sp}&status=live&limit=50&src=matchxray.app')
    try:
        L=json.loads(j);M=L.get('matches',[]);P(sp,len(M),json.dumps(M[:1])[:700])
        for m in M[:4]:
            sl=m['url'].rstrip('/').split('/')[-1];d=json.loads(al(f'https://sportscore.com/api/widget/match/?sport={sp}&slug={sl}&src=matchxray.app')).get('match',{});P('  detay',sl[:40],{k:d.get(k) for k in('status','status_text','live_minute','coverage_mlive','tracker','clock','timer','period','time')},sorted(d)[:60])
    except Exception as x:P(sp,str(x)[:100],j[:200])
for u in('https://live.euroleague.net/api/Header?gamecode=1&seasoncode=U2026','https://api-live.euroleague.net/v2/competitions/U/seasons/U2026/games?limit=3'):P(u[-50:],al(u)[:300])
