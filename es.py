import urllib.request as U,json,re
x=U.urlopen('https://raw.githubusercontent.com/arda2626/matchxray/main/sitemap.xml').read().decode()
u=[l for l in re.findall('<loc>([^<]+)',x) if re.search(r'app/(takim|maclar)/',l)]
K='7c1f0a9e5b3d4286a1c4e87d90b2f365'
r=U.Request('https://api.indexnow.org/indexnow',data=json.dumps({'host':'matchxray.app','key':K,'keyLocation':f'https://matchxray.app/{K}.txt','urlList':u}).encode(),headers={'content-type':'application/json; charset=utf-8'})
try:print('MAC',len(u),U.urlopen(r).status)
except Exception as e:print('MAC',len(u),e)
