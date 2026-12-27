import urllib.request,time
B='https://matchxray-api.ardarn26.workers.dev'
for q in range(2):
  ok=0;print('MAC',time.strftime('%H:%M:%S',time.gmtime()))
  for p in ['/sayi','/canli','/sonuc','/push/anahtar','/olcum']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);b=x.read().decode();ok+=1;print('MAC',p,x.status,len(b),b[:1500 if p=='/olcum' else 700 if p=='/sayi' and not q else 100].replace('\n',' '))
    except Exception as e:print('MAC',p,e,getattr(e,'read',lambda:b'')()[:250])
  if ok<5 or q:break
  time.sleep(300)
