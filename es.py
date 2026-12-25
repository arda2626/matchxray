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

import urllib.request as R,urllib.error,re
for ad,ua in(('Google','Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'),('Bing','Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'),('Yandex','Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)')):
    for u in('','robots.txt','sitemap.xml','tahmin/bugun/','maclar/bugun/'):
        try:
            with R.urlopen(R.Request('https://matchxray.app/'+u,headers={'user-agent':ua}),timeout=30) as r:t=r.read().decode('utf8','replace');print('MAC',ad,u or '/',r.status,len(t),r.headers.get('x-robots-tag'),re.findall(r'<meta name="robots"[^>]*>',t)[:1],re.findall(r'<title>(.*?)</title>',t)[:1])
        except urllib.error.HTTPError as h:print('MAC',ad,u,h.code)
for u in('https://www.bing.com/search?q=site%3Amatchxray.app','https://html.duckduckgo.com/html/?q=site%3Amatchxray.app'):
    r=al(u,{'user-agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile Safari/604.1'});print('MAC ara',u[:30],len(r),len(set(re.findall(r'matchxray\.app/[a-z0-9/-]*',r))))
r=al('https://matchxray-api.ardarn26.workers.dev/durum');print('MAC durum',r[:600])
