import json,urllib.request,re
def al(u,ham=0):
    try:
        t=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read().decode('utf8','ignore');return t if ham else json.loads(t)
    except Exception as x:return 'HATA '+str(x)[:100] if ham else {'hata':str(x)[:100]}
j=al('https://matchxray-api.ardarn26.workers.dev/sayi');G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-10:]:print('MAC',g,G[g])
t=al('https://t.me/matchxray',1);print('MAC telegram',re.findall(r'([\d ]+ subscribers?)',t)[:1])
s=al('https://matchxray.app/sitemap.xml',1);print('MAC sitemap',len(re.findall('<loc>',s)),re.findall('<loc>([^<]+)',s)[:6])
r=al('https://matchxray.app/robots.txt',1);print('MAC robots',r[:300].replace('\n',' | '))
