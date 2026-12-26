import json,urllib.request,time,os,subprocess
def al(u):return json.loads(urllib.request.urlopen(urllib.request.Request('https://matchxray-api.ardarn26.workers.dev'+u,headers={'user-agent':'Mozilla/5.0'}),timeout=40).read())
for i in range(5):
    j=al('/canli');print('MAC',j['n'],j['h'],{k:(v['s'],v['c']) for k,v in j['m'].items() if v.get('e')});print('MAC saat',[(k,v['c'],v.get('y'),v.get('u') and round(j['s']/1000-v['u']),v.get('r')) for k,v in j['m'].items() if 'y' in v]);time.sleep(100)
