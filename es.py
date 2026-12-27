import urllib.request,re
for u in ['','bugunku-mac-tahminleri/','super-lig-tahmin/','nba-tahmin/','voleybol-tahmin/','karne/','nasil-calisir/','tahmin/bugun/','og/karne.jpg','robots.txt','sitemap.xml']:
    try:
        x=urllib.request.urlopen(urllib.request.Request('https://matchxray.app/'+u+'?z=9',headers={'user-agent':'Mozilla/5.0'}),timeout=25);b=x.read();s=b.decode('utf8','ignore');t=re.search('<title>(.*?)</title>',s);print('MAC',u,x.status,len(b),t and t[1],re.findall('og:image" content="(.*?)"',s)[:1])
    except Exception as e:print('MAC',u,e)
