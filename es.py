import subprocess,json,collections,os
json.dump({'mac':[],'sonuc':{},'takim':{},'gm':{}},open('/tmp/y.json','w'))
r=subprocess.run(['node','sporlar.mjs','/tmp/y.json'],capture_output=True,text=True)
for l in (r.stdout+r.stderr).split('\n'):
    if l:print('MAC',l[:900])
y=json.load(open('/tmp/y.json'));L={v[0]:v[1] for v in json.load(open('spor-lig.json')).values()};e=json.load(open('spor-lig.json'))
print('MAC mac',len(y['mac']),'yeni takim',len(y['takim']),'sonuc',y['sonuc'],'iptal',y.get('iptal'))
print('MAC',collections.Counter(L[m['lg']] for m in y['mac']).most_common(90))
print('MAC ad',[v['ad'] for v in list(y['takim'].values())[:60]])
print('MAC eski takim',sum(1 for m in y['mac'] for k in(m['h'],m['a']) if k not in y['takim']))
