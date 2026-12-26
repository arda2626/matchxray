import json,urllib.request,datetime,time,re
def al(u,ham=0):
    try:
        t=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read().decode();return t if ham else json.loads(t)
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev';S='https://matchxray.app/';z='?z=%d'%time.time()
s=al(A+'/sayi');print('MAC bildirim',{k:v for k,v in s.items() if k!='gun'})
B=al(S+'bildir.json'+z);c=al(A+'/canli');n=time.time();print('MAC veri',B['at'],'servis',c.get('n'),c.get('h'),'429',c.get('q'))
Y=B.get('SM',{});vol=[l for l,e in Y.items() if e=='🏐'];E=[]
for m in B['M']:
    t=datetime.datetime.fromisoformat(m[4].replace('Z','+00:00')).timestamp()
    if n-6*86400<t<n-4*3600 and m[0] not in B['R'] and not(c['m'].get(m[0]) or {}).get('e'):E.append((m[0],m[4],round((n-t)/3600)))
print('MAC sonucsuz',len(E),E[:40]);v=[m[0] for m in B['M'] if (m[1] in vol or re.match(r'v[a-z]$',m[1])) and m[0] in B['R']];print('MAC sonuclu voleybol',len(v),'SAKSTI',B['R'].get('vg-SAKSTI-1226'),c['m'].get('vg-SAKSTI-1226'))
k=al(S+'kupon.json'+z);print('MAC iy',{x:len(re.findall(x,json.dumps(k))) for x in('iy5','iya')})
a=al(S+'asmac.json'+z);print('MAC ekmac',len(a.get('M',{})) if isinstance(a,dict) else a)
