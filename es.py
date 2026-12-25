import urllib.request as q,urllib.error as ue,json,traceback
def g(u,d=None,h={}):
    try:
        r=q.urlopen(q.Request(u,data=d,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app','content-type':'application/json',**h}),timeout=25);return r.status,r.read().decode()
    except ue.HTTPError as e:return e.code,e.read().decode()[:200]
try:
    s=g('https://matchxray.app/lig.js?z=2')[1];A=''
    print('MAC sw',g('https://matchxray.app/sw.js')[0],'lig',"GOLSES" in s)
    a=g(A+'/push/anahtar');b=g(A+'/push/anahtar');print('MAC anahtar',a[0],a[1][:100],a==b)
    print('MAC takip',g(A+'/takip',b'{"t":["trBJK"]}',{'x-kim':'k:'+'0'*32}))
    print('MAC kotu',g(A+'/push/ac',b'{"e":"https://evil.com/x"}',{'x-kim':'k:'+'0'*32}))
except Exception as e:print('MAC HATA',repr(e))
