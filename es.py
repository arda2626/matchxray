import os,json,time,urllib.request as q,urllib.error as ue
K=os.environ.get('ALLSPORTS_KEY','').strip();H='allsportsapi2.p.rapidapi.com';print('MAC anahtar var',bool(K),len(K))
def g(y):
    try:
        t=time.time();r=q.urlopen(q.Request('https://'+H+y,headers={'x-rapidapi-host':H,'x-rapidapi-key':K,'user-agent':'matchxray'}),timeout=30);b=r.read();h=r.headers
        print('MAC',y,r.status,len(b)//1024,'KB',round(time.time()-t,2),'sn kalan',h.get('x-ratelimit-requests-remaining'),h.get('content-encoding'));return json.loads(b) if b else {}
    except ue.HTTPError as e:print('MAC',y,'HATA',e.code,e.read().decode()[:160].replace(K,'***') if K else '');return None
    except Exception as e:print('MAC',y,type(e).__name__);return None
if K:
    for y in('/api/matches/live','/api/basketball/matches/live','/api/tennis/events/live','/api/volleyball/matches/live','/api/ice-hockey/matches/live','/api/handball/matches/live'):
        j=g(y);E=(j or {}).get('events') or []
        print('MAC  maç',len(E),sorted({(e.get('tournament') or {}).get('name','') for e in E})[:10])
        for e in E[:2]:
            print('MAC  ',json.dumps({k:e.get(k) for k in('id','homeScore','awayScore','status','time','statusTime','changes','lastPeriod','startTimestamp')},ensure_ascii=False)[:900])
        time.sleep(.4)
