import urllib.request as q,urllib.error as ue
A='https://matchxray-api.ardarn26.workers.dev'
def g(u,d=None,h={}):
    try:
        r=q.urlopen(q.Request(A+u,data=d,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app','content-type':'application/json',**h}),timeout=25);return r.status,r.read().decode()[:200]
    except ue.HTTPError as e:return e.code,e.read().decode()[:200]
a=g('/push/anahtar');print('MAC anahtar',a,a==g('/push/anahtar'))
K={'x-kim':'k:'+'0'*32}
print('MAC takip',g('/takip',b'{"t":["trBJK"]}',K));print('MAC kotu',g('/push/ac',b'{"e":"https://evil.com/x"}',K));print('MAC ana',g('/'))
