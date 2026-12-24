import urllib.request as U,json,time
for i in range(3):
    r=U.urlopen(U.Request('https://matchxray-api.ardarn26.workers.dev/sonuc?z=%d'%time.time(),headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);print('MAC',time.strftime('%H:%M:%S'),r.headers.get('access-control-allow-origin'),r.read().decode()[:1500]);time.sleep(35)
b=json.loads(U.urlopen('https://matchxray.app/bildir.json').read());n=time.time()*1000
print('MAC bekleyen',[(s[2],round((n-s[1])/6e4)) for s in b['SS'] if len(s)>2 and n>s[1]+85*6e4])
