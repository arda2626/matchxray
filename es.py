import urllib.request as U,json
S='https://matchxray.app/'
print('MAC',U.urlopen(U.Request(S+'maclar/hafta-sonu/',headers={'user-agent':'M'})).status)
b=json.dumps({'host':'matchxray.app','key':'7c1f0a9e5b3d4286a1c4e87d90b2f365','keyLocation':S+'7c1f0a9e5b3d4286a1c4e87d90b2f365.txt','urlList':[S,S+'yaris/',S+'maclar/hafta-sonu/',S+'maclar/bugun/',S+'maclar/yarin/']}).encode()
for a in('https://www.bing.com/indexnow','https://yandex.com/indexnow'):
    try:print('MAC',a,U.urlopen(U.Request(a,data=b,headers={'content-type':'application/json; charset=utf-8'})).status)
    except Exception as e:print('MAC',a,e)
