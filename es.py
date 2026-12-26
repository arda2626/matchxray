import json,urllib.request,os,time
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app',**h}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev'
B=al('https://matchxray.app/bildir.json');n=time.time()*1000
L=[s for s in B['SS'] if n-120*6e4<s[1]<n-6e4];print('MAC canli ss',len(L))
for s in L[:45]:
    g=al(A+'/grafik?m=%s'%s[0]);a=al(A+'/ayrinti?m=%s'%s[2]) if len(s)>2 else {}
    print('MAC',s,int((n-s[1])/6e4),'dk satir',len(g.get('l',[])),'k',(g.get('k') or [])[-1:],'g',len((a.get('g') or {}).get('p',a.get('g') or [])) if a.get('g') else 0,'o',str((a.get('o') or {}).get('e') if isinstance(a.get('o'),dict) else 0)[:80], g.get('hata',''))
