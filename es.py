import urllib.request as U,json,time
def g(u):
    try:
        r=U.urlopen(U.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app','referer':'https://matchxray.app/'}),timeout=30);return json.loads(r.read()),dict(r.headers)
    except Exception as e:return {'hata':str(e)},{}
I={'an-TEUEGN':'dj2ryohl601kq1z','an-DINTIR':'l5ergph4x6lzr8k','tn-DODYOU':'3glrw7hnv8jpqdy','ie-HAPMAC':'pxwrxlhl11pzryk','is-KFADIM':'vjxm8ghey481r6o','eg-CERAHL':'y39mp1h62gn9moj','eg-PETFUT':'k82rekhg7p48rep'}
K='https://sportscore.com/api/'
for tur in range(4):
    d,h=g(K+'v1/fixtures/?sport=football&date=2026-12-24&limit=500&src=matchxray.app');L={x['url'].strip('/').split('/')[-1]:x for x in d.get('matches',[])}
    print('MAC saat',time.strftime('%H:%M:%S',time.gmtime()),'liste',len(L),{k:v for k,v in h.items() if k.lower() in('cache-control','age','cf-cache-status','date')},d.get('hata',''))
    for a,i in I.items():
        x=L.get(i);m,hh=g(K+f'widget/match/?sport=football&id={i}&src=matchxray.app');y=m.get('match') or {}
        print('MAC  ',a,'| liste:',x and [x.get(k) for k in('status','status_text','home_score','away_score','minute')],'| maç:',[y.get(k) for k in('status','status_text','home_score','away_score')],m.get('hata',''),hh.get('Cache-Control'),hh.get('Age'))
    if tur==0:print('MAC',json.dumps({k:v for k,v in (L.get(I['an-TEUEGN']) or {}).items()})[:900])
    if tur<3:time.sleep(75)
