import urllib.request,json
B='https://matchxray-api.ardarn26.workers.dev'
for p in ['/sayi','/sonuc','/push/anahtar','/grafik?id=x','/canli?s=fut','/as/fut','/saglik','/']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);print('MAC',p,x.status,x.read().decode()[:160].replace('\n',' '))
    except Exception as e:print('MAC',p,e,getattr(e,'read',lambda:b'')()[:200])
