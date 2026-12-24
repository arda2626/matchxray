import os,json,urllib.request as U,datetime as D,collections as C,time
K=os.environ.get('FUTBOL_KEY','')
def al(s,y):
    r=U.urlopen(U.Request('https://v1.%s.api-sports.io/'%s+y,headers={'x-apisports-key':K}),timeout=40);j=json.load(r);print('MAC',s,y,'hata',j.get('errors'),'adet',j.get('results'),'kalan',r.headers.get('x-ratelimit-requests-remaining'));time.sleep(6.5);return j.get('response') or []
b=D.datetime.utcnow().date()
for s in('basketball','hockey','handball','rugby','baseball','afl'):
  try:
    for g in(-1,0,1):
        l=al(s,'games?date='+str(b+D.timedelta(days=g)));c=C.Counter((x['country']['name'],x['league']['name'],x['league']['id'],x['league']['type'],str(x['league']['season'])) if 'country' in x else ('-',x['league'].get('name'),x['league']['id'],'','') for x in l)
        print('MAC  durum',g,C.Counter(x['status']['short'] for x in l))
        for k,n in c.most_common(70 if g==-1 else 12):print('MAC  ',g,n,'|'.join(map(str,k)))
        if l and g==-1:print('MAC ornek',json.dumps(l[0])[:1000])
        if g==1 and l and s!='afl':
            o=al(s,'odds?game=%d'%l[len(l)//2]['id'])
            for q in o[:1]:print('MAC  bk',len(q['bookmakers']),[(z['name'],[(v['value'],v['odd']) for v in z['values']][:3]) for z in q['bookmakers'][0]['bets']][:6])
  except Exception as e:print('MAC hata',s,repr(e)[:200])
for sp in('basketball','ice-hockey','hockey','handball','tennis','cricket'):
    try:
        r=U.urlopen(U.Request('https://sportscore.com/api/v1/fixtures/?sport=%s&date=%s&limit=500'%(sp,b),headers={'user-agent':'matchxray.app','accept':'application/json'}),timeout=30);j=json.load(r);m=j.get('matches') or [];print('MAC ss',sp,len(m),C.Counter(x.get('status') for x in m),json.dumps(m[0])[:700] if m else '')
    except Exception as e:print('MAC ss',sp,repr(e)[:100])
