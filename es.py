import urllib.request as U,urllib.error as E,time
K='https://sportscore.com/api/'
def g(u):
    try:r=U.urlopen(U.Request(u,headers={'user-agent':'Mozilla/5.0','referer':'https://matchxray.app/'}),timeout=30);return r.status,{k:v for k,v in r.headers.items() if 'imit' in k or 'etry' in k}
    except E.HTTPError as e:return e.code,{k:v for k,v in e.headers.items() if 'imit' in k or 'etry' in k},e.read()[:200]
t=time.time()
for i in range(26):
    print('MAC',round(time.time()-t,1),g(K+'widget/match/?sport=football&id=dj2ryohl601kq1z&src=matchxray.app'))
print('MAC liste',g(K+'v1/fixtures/?sport=football&date=2026-12-24&limit=500&src=matchxray.app'))
for i in range(6):
    time.sleep(11);print('MAC',round(time.time()-t,1),g(K+'v1/fixtures/?sport=football&date=2026-12-24&limit=500&src=matchxray.app'))
