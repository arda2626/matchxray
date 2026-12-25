import urllib.request as q,json,re
def g(u,d=None,h={}):
    try:
        r=q.urlopen(q.Request(u,data=d,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app','content-type':'application/json',**h}),timeout=25);return r.status,r.read().decode()
    except q.HTTPError as e:return e.code,e.read().decode()[:200]
s=g('https://matchxray.app/lig.js?z=1')[1];A=re.search(r"https://matchxray-api[^'\"`]+",s+g('https://matchxray.app/')[1]).group(0)
print('MAC sw',g('https://matchxray.app/sw.js')[0],'lig',"GOLSES" in s)
a=g(A+'/push/anahtar');b=g(A+'/push/anahtar');print('MAC anahtar',a[0],len(json.loads(a[1]).get('k','')),a==b)
print('MAC takip',g(A+'/takip',b'{"t":["trBJK"]}',{'x-kim':'k:'+'0'*32}))
print('MAC kotu',g(A+'/push/ac',b'{"e":"https://evil.com/x"}',{'x-kim':'k:'+'0'*32}))
