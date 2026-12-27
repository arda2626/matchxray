import urllib.request,time
B='https://matchxray-api.ardarn26.workers.dev'
for q in range(2):
  print('MAC',time.strftime('%H:%M:%S',time.gmtime()))
  for p in ['/sayi','/sonuc','/canli','/olcum']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);b=x.read().decode();print('MAC',p,x.status,len(b),b[:1500 if (p=='/sayi' and not q) or p=='/olcum' else 120].replace('\n',' '))
    except Exception as e:print('MAC',p,e,getattr(e,'read',lambda:b'')()[:300])
  if not q:time.sleep(150)
