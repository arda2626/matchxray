import urllib.request as U,json,re
def g(u,d=None,h={}):
    try:
        r=U.urlopen(U.Request(u,data=d,headers={'user-agent':'Mozilla/5.0',**h}),timeout=40);return r.status,r.read().decode('utf8','ignore'),dict(r.headers)
    except Exception as e:return getattr(e,'code',0),str(e),{}
S='https://matchxray.app/'
c,t,_=g(S+'sitemap.xml');u=re.findall('<loc>([^<]+)',t);print('MAC harita',c,len(u),t.count('<lastmod>'))
for y in('','puan-durumu/super-lig/','istatistik/','karne/','nasil-calisir/','robots.txt','7c1f0a9e5b3d4286a1c4e87d90b2f365.txt','google5d573eb694a1e27d.html','olmayan-sayfa/'):
    c,x,h=g(S+y);print('MAC',y,c,len(x),(re.findall('<title>([^<]*)',x) or [x[:60]])[0], 'noindex' if 'noindex' in x else '')
for w in('http://matchxray.app/','https://www.matchxray.app/','https://matchxray.pages.dev/puan-durumu/super-lig/'):
    try:r=U.urlopen(U.Request(w,headers={'user-agent':'Mozilla/5.0'}),timeout=30);print('MAC',w,r.status,r.geturl())
    except Exception as e:print('MAC',w,e)
b=json.dumps({'host':'matchxray.app','key':'7c1f0a9e5b3d4286a1c4e87d90b2f365','keyLocation':S+'7c1f0a9e5b3d4286a1c4e87d90b2f365.txt','urlList':u}).encode()
for a in('https://www.bing.com/indexnow','https://yandex.com/indexnow','https://search.seznam.cz/indexnow','https://searchadvisor.naver.com/indexnow'):
    c,x,_=g(a,b,{'content-type':'application/json; charset=utf-8'});print('MAC',a,c,x[:80].replace('\n',' '))
