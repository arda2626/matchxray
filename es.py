import urllib.request,json,re
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30);return r.status,dict(r.headers),r.read().decode('utf8','replace')
    except urllib.error.HTTPError as e:return e.code,dict(e.headers),e.read().decode('utf8','replace')
s,h,t=al('https://matchxray.app/');print('MAC ana',s,h.get('server') or h.get('Server'),re.findall(r'/(?:sistem|app)\.(?:js|css)\?v=\d+',t))
for y in('sistem.js?v=1','app.js?v=13','sistem.css?v=2','kupon.json','karne/','istatistik/','nasil-calisir/','veri.js','secki.json'):
    s,h,t=al('https://matchxray.app/'+y);print('MAC',y,s,len(t),'Sistem Havuzu' in t)
for y in('','sayi','canli','olcum'):
    s,h,t=al('https://matchxray-api.ardarn26.workers.dev/'+y);print('MAC api /'+y,s,t[:220])
