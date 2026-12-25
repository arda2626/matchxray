import subprocess,base64,gzip
r=subprocess.run(['node','ekmac.mjs'],capture_output=True,text=True);print('MAC CIK',r.stdout.replace('\n',' ~ ')[:9000],r.stderr[-1500:].replace('\n',' ~ '))
for f in('ekmac.js','ekmac.json'):
    b=base64.b64encode(gzip.compress(open(f,'rb').read())).decode()
    for i in range(0,len(b),3000):print('MACF',f,b[i:i+3000])
