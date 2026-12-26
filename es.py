import os,json,urllib.request,urllib.parse,time
k=os.environ['ALLSPORTS_KEY'].strip();B='https://prod.api.market/api/v1/recodex/allsportsapi/api/'
def al(y):
    try:
        s=urllib.request.urlopen(urllib.request.Request(B+y,headers={'x-api-market-key':k,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30).read();return json.loads(s) if s else {'bos':1}
    except Exception as x:return {'hata':str(x)[:120]}
def ev(j):return [(e['id'],e['tournament']['name'],e['homeTeam']['name'],e['awayTeam']['name'],e['startTimestamp'],e['status']['type'],e['homeScore'].get('current'),e['awayScore'].get('current')) for e in j.get('events',[])]
for s,q in(('volleyball','Suntory Sunbirds Osaka'),('volleyball','Wolfdogs Nagoya'),('basketball','Shiga'),('ice-hockey','Kobe Stars'),('basketball','Shandong')):
    j=al(f'{s}/search/{urllib.parse.quote(q)}');R=[(r['type'],r['entity'].get('id'),r['entity'].get('name'),(r['entity'].get('sport') or {}).get('slug'),r['entity'].get('gender')) for r in j.get('results',[])][:6];print('MAC',s,q,R or str(j)[:200])
    t=next((r for r in R if r[0]=='team'),None)
    if t:
        for y in(f'{s}/team/{t[1]}/matches/previous/0',f'{s}/team/{t[1]}/events/last/0'):
            j=al(y);print('MAC',y,ev(j)[-3:] or str(j)[:120])
for y in('volleyball/scheduled-tournaments/26/12/2026/page/1','volleyball/category/1/events/26/12/2026'):
    j=al(y);print('MAC',y,list(j),str(j)[:300])
j=al('volleyball/scheduled-tournaments/26/12/2026/page/1')
for t in(j.get('scheduled') or j.get('tournaments') or [])[:80]:
    x=t.get('tournament',t);print('MAC T',x.get('id'),x.get('name'),(x.get('uniqueTournament') or {}).get('id'),x.get('category',{}).get('name'))
