import subprocess as S,json,gzip,base64,os
json.dump({'sonuc':{},'puan':{},'takim':{},'mac':[],'gm':{}},open('/tmp/y.json','w'))
for c in(['node','sporlar.mjs','/tmp/y.json'],['node','yaris.mjs','/tmp/y.json']):
    r=S.run(c,capture_output=True,text=True,env={**os.environ,'YALNIZ':'hen,bey,rug,afl'})
    for l in (r.stdout+r.stderr).split('\n'):print('MAC',l[:900])
b=base64.b64encode(gzip.compress(json.dumps([open(f).read() for f in('/tmp/y.json','spor.json','spor-lig.json','f1.js')]).encode())).decode()
for i in range(0,len(b),3000):print('MACB',b[i:i+3000])
