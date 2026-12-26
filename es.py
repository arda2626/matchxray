import urllib.request,urllib.error,os,time,json
T='https://prod.api.market/api/v1/recodex/allsportsapi/api/';K={'x-api-market-key':os.environ['ALLSPORTS_KEY'],'user-agent':'Mozilla/5.0'}
for i in range(6):
    t=time.time()
    try:
        r=urllib.request.urlopen(urllib.request.Request(T+('matches/live' if i%2==0 else 'basketball/matches/live'),headers=K),timeout=20);b=r.read();print('MAC',r.status,len(b),round(time.time()-t,2),{k:v for k,v in r.headers.items() if any(z in k.lower() for z in('limit','remain','reset','retry','quota','usage'))},flush=True)
    except urllib.error.HTTPError as x:
        print('MAC',x.code,x.read()[:400],{k:v for k,v in x.headers.items() if k.lower() not in('set-cookie','report-to','nel')},flush=True)
    except Exception as x:print('MAC',x,flush=True)
    time.sleep(7)
s=json.loads(urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev/canli',headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'})).read());print('MAC servis',s.get('n'),s.get('h'),s.get('z'),int(time.time()*1000))
