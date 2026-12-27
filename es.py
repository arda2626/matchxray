import urllib.request,time
B='https://matchxray-api.ardarn26.workers.dev'
for q in range(12):
  ok=0;print('MAC',time.strftime('%H:%M:%S',time.gmtime()))
  for p in ['/sayi','/canli','/olcum']:
    r=urllib.request.Request(B+p,headers={'origin':'https://matchxray.app','user-agent':'Mozilla/5.0'})
    try:
        x=urllib.request.urlopen(r,timeout=20);b=x.read().decode();ok+=1;print('MAC',p,x.status,len(b),b[:900 if p!='/canli' else 120].replace('\n',' '))
    except Exception as e:print('MAC',p,e)
  if ok==3:break
  time.sleep(40)
