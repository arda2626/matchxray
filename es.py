import urllib.request,re
al=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
t=al('https://matchxray.app/?z=9');print('MAC',re.findall(r'/(?:app|secki|dil|pazar)\.js\?v=\d+',t))
for f in('app.js?v=18','secki.js?v=7','pazar.js?v=2'):
    x=al('https://matchxray.app/'+f);print('MAC',f,'Gerçek oran' in x,x.count('iyasa beklentisi'))
