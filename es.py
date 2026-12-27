import urllib.request,time
B='https://matchxray-api.ardarn26.workers.dev'
time.sleep(20)
for q in range(2):
  print('MAC',time.strftime('%H:%M:%S',time.gmtime()))
  for p in ['/sayi','/canli','/sonuc','/push/anahtar','/olcum']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);b=x.read().decode();print('MAC',p,x.status,len(b),b[:900] if p=='/olcum' else '')
    except Exception as e:print('MAC',p,e,getattr(e,'read',lambda:b'')()[:250])
  if not q:time.sleep(300)
