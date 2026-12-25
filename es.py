import urllib.request as q,urllib.error as ue,json,time
def g(u,d=None):
    try:
        r=q.urlopen(q.Request(u,data=d,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=25);return r.status,r.read().decode()
    except ue.HTTPError as e:return e.code,e.read().decode()
S='https://matchxray.app/'
for y in('','sw.js','say.js','isabet/','karne/','tahmin/en-guvenli/','sitemap.xml','yok-boyle-sayfa/'):
    a=g(S+y);print('MAC',y or 'ana',a[0],len(a[1]),'tnt' in a[1],'en-guvenli' in a[1])
A='https://matchxray-api.ardarn26.workers.dev'
print('MAC say',g(A+'/say?y=p_d',b''));j=json.loads(g(A+'/sayi')[1]);print('MAC sayi',[x for x in j['gun'] if x['k'].startswith(('p_','e_'))][:4])
