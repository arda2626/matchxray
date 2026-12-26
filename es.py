import json,urllib.request,time
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
S='https://matchxray.app/';A='https://matchxray-api.ardarn26.workers.dev'
z=str(int(time.time()))
a=al(S+'aslist.json?z='+z);print('MAC aslist',len(a),list(a.items())[:2])
k=al(S+'kupon.json?z='+z);print('MAC kupon',[x for x in ('iy5','iya') if x in json.dumps(k)])
c=al(A+'/canli?t=1');print('MAC canli',c.get('n'),c.get('h'),len(c.get('m',{})),c.get('hata'))
b=al(S+'bildir.json?z='+z);n=0
o=al(S+'yeni.json?z='+z)
import re
h=urllib.request.urlopen(urllib.request.Request(S+'?z='+z,headers={'user-agent':'Mozilla/5.0'})).read().decode();print('MAC sayfa',re.findall(r'(?:grafik|lig|ayr|duzen)\.(?:js|css)\?v=\d+',h))
