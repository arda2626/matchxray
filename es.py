import json,urllib.request as U
K='7c1f0a9e5b3d4286a1c4e87d90b2f365';S='https://matchxray.app/'
b=json.dumps(dict(host='matchxray.app',key=K,keyLocation=S+K+'.txt',urlList=[S]+[S+'canli-skor/'+x for x in('','futbol/','basketbol/','tenis/')])).encode()
for h in('https://api.indexnow.org/indexnow','https://yandex.com/indexnow','https://www.bing.com/indexnow'):
    try:print('MAC',h,U.urlopen(U.Request(h,b,{'content-type':'application/json; charset=utf-8'}),timeout=30).status)
    except Exception as e:print('MAC',h,e)
for u in('canli-skor/','canli-skor/tenis/','cs.js'):print('MAC',u,U.urlopen(U.Request(S+u,headers={'user-agent':'Mozilla/5.0'}),timeout=30).status)
