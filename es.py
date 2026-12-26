import json,urllib.request
def al(u):
    try:return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read())
    except Exception as x:return {'hata':str(x)[:150]}
c=al('https://matchxray-api.ardarn26.workers.dev/canli');print('MAC',c['m'].get('vg-SAKSTI-1226'),c.get('n'),c.get('h'),c.get('q'),round((c['s']-c['z'])/1e3,1))
