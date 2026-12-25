import json,urllib.request as U
j=json.loads(U.urlopen(U.Request('https://matchxray-api.ardarn26.workers.dev/sonuc',headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read());k=j.get('k',{})
print('MAC izlenen',len(k),'kartlı',{a:b for a,b in k.items() if b[0]+b[1]},'bizertin',k.get('tu-CABPRO'))
