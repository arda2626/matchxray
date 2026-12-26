import os,json,time,urllib.request,urllib.error
k=os.environ.get('ALLSPORTS_KEY','').strip()
print('MAC anahtar var mi',bool(k),'bosluk/satir temiz mi',k==os.environ.get('ALLSPORTS_KEY',''))
def al(b,h,y):
    t=time.time()
    try:
        r=urllib.request.urlopen(urllib.request.Request(b+y,headers={**h,'accept':'application/json','user-agent':'Mozilla/5.0'}),timeout=30);s=r.read();c=r.status;H=r.headers
    except urllib.error.HTTPError as x:s=x.read();c=x.code;H=x.headers
    except Exception as x:print('MAC',y,'HATA',type(x).__name__);return
    try:n=len(json.loads(s).get('events',[]))
    except Exception:n='-'
    print('MAC',b[8:24],y,c,'mac',n,'boyut',len(s),'sn',round(time.time()-t,2),{a:v for a,v in H.items() if 'limit' in a.lower() or 'quota' in a.lower() or 'unit' in a.lower()}, '' if c==200 else s[:160].decode('utf8','replace').replace(k,'***').replace('\n',' '))
A=('https://prod.api.market/api/v1/recodex/allsportsapi',{'x-api-market-key':k})
R=('https://allsportsapi2.p.rapidapi.com',{'x-rapidapi-key':k,'x-rapidapi-host':'allsportsapi2.p.rapidapi.com'})
al(*A,'/api/matches/live')
al(*A,'/api/basketball/matches/live')
al(*A,'/api/tennis/events/live')
al(*R,'/api/matches/live')
