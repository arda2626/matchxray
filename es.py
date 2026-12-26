import json,urllib.request,time
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev'
c=al(A+'/canli');L=[i for i in c['m'] if not c['m'][i].get('e')];print('MAC',len(L),c.get('n'),c.get('h'),'429:',c.get('q'))
t=time.time();n=0;A_=0;D_=0
for i in L[:25]:
    d=al(A+'/detay?m='+i);a=al(A+'/ayrinti?m='+i);n+=1;D_+=bool(d.get('l'));A_+=len(a)>0
    print('MAC',i,len(d.get('l') or []),[b[0] for b in d.get('b') or []],{k:(len(v) if hasattr(v,'__len__') else v) for k,v in a.items()},(a.get('o') or {}).get('e','')[-2:] if isinstance(a.get('o'),dict) and a['o'].get('e') else '')
print('MAC dolu istatistik',D_,'ayrinti',A_,'/',n,round(time.time()-t),'sn');w=[]
for _ in range(8):
    c=al(A+'/canli');w.append(round((c['s']-c['z'])/1e3,1));time.sleep(2)
print('MAC liste yasi sn',w,c.get('n'),'429:',c.get('q'),c.get('h'))
