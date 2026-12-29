import urllib.request,re
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30);return r.status,r.read().decode('utf8','replace')
    except urllib.error.HTTPError as e:return e.code,e.read().decode('utf8','replace')
s,t=al('https://matchxray.app/');print('MAC ana',s,re.findall(r'/(?:sistem|app|kabuk|dil|tema)\.(?:js|css)\?v=\d+',t))
for y in('kabuk.js?v=1','dil.js?v=1','tema.css?v=1','dil/ar.json?v=2','dil/en.json?v=2','analiz.json','kupon.json','karne/'):
    s,t=al('https://matchxray.app/'+y);print('MAC',y,s,len(t),'"OPT"' in t)
for y in('','ulke','canli'):
    s,t=al('https://matchxray-api.ardarn26.workers.dev/'+y);print('MAC api /'+y,s,t[:150])
