import json,urllib.request
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev'
c=al(A+'/canli');B=al('https://matchxray.app/bildir.json')
L=urllib.request.urlopen(urllib.request.Request('https://matchxray.app/ssc.json',headers={'user-agent':'Mozilla/5.0'}),timeout=30).read().decode() if 0 else ''
import subprocess,os,re,glob
j=al('https://sportscore.com/api/widget/matches/?sport=football&status=live&limit=60')
print('MAC ss',str(j)[:200])
for m in (j.get('matches') or j.get('results') or [])[:60]:
    i=m.get('id') or m.get('slug');g=al(A+'/grafik?m='+str(i));k=g.get('k') or []
    if k:print('MAC G',i,len(g.get('l',[])),k[-4:])
