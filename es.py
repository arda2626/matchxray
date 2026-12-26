import urllib.request
for u in ['https://matchxray-api.ardarn26.workers.dev/sayi']:
    r=urllib.request.Request(u,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);print('MAC',x.status,x.read().decode()[:2500])
    except Exception as e:print('MAC HATA',e,getattr(e,'read',lambda:b'')()[:300])
