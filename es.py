import urllib.request as U,json,os
K=os.environ.get('FUTBOL_KEY','')
t=json.loads(U.urlopen(U.Request('https://v1.volleyball.api-sports.io/teams?id=1273',headers={'x-apisports-key':K})).read());print('MAC',json.dumps(t)[:500])
for u in [t['response'][0]['logo']]+[f'https://media.api-sports.io/{s}/teams/{i}.png' for s,i in(('volleyball',1273),('volleyball',739),('basketball',839),('hockey',475),('hockey',1),('handball',861),('basketball',5592))]:
    for h in({},{'user-agent':'Mozilla/5.0'}):
        try:r=U.urlopen(U.Request(u,headers=h));b=r.read();print('MAC',u,r.status,r.headers.get('content-type'),len(b),b[:4],b[24:29])
        except Exception as e:print('MAC',u,h,e)
