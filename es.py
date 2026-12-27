import urllib.request,time
B='https://matchxray-api.ardarn26.workers.dev'
print('MAC',time.strftime('%H:%M:%S',time.gmtime()))
for p in ['/sayi','/canli','/sonuc','/olcum']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);b=x.read().decode();print('MAC',p,x.status,len(b),b[:1000] if p=='/olcum' else b[-160:] if p=='/sayi' else '')
    except Exception as e:print('MAC',p,e,getattr(e,'read',lambda:b'')()[:250])
