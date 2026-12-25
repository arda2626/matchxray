import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})

import base64,gzip
r=subprocess.run('git clone -q --depth 1 https://github.com/arda2626/matchxray /tmp/r && cd /tmp/r && GITHUB_ACTIONS=1 node oyuncu.mjs',shell=True,capture_output=True,text=True);print('MAC',r.stdout[-300:],r.stderr[-300:])
d=base64.b64encode(gzip.compress(open('/tmp/r/oyuncu.json','rb').read())).decode()
for q in range(0,len(d),3000):print('MAC RES',0,d[q:q+3000])
print('MAC servis',al('https://matchxray-api.ardarn26.workers.dev/skor?y=basketball/nba&d=20261225',{'origin':'https://matchxray.app'})[:160])
