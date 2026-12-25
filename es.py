import subprocess,json,os
sc=lambda *a:subprocess.run(a,capture_output=True,text=True,env={**os.environ,'FUTBOL_KEY':'yok'})
# yedek yol denenir: anahtar bilerek geçersiz, kapalı hesaba sorgu gitmez
json.dump({'mac':[],'sonuc':{},'takim':{},'gm':{}},open('/tmp/y.json','w'))
src=open('dunya.mjs').read().replace("let kal=100,cagri=0","let kal=0,cagri=0");open('dunya_t.mjs','w').write(src)
r=sc('node','dunya_t.mjs','/tmp/y.json')
for l in (r.stdout+r.stderr).split('\n'):
    if l and not l.startswith('skor yok'):print('MAC',l[:500])
y=json.load(open('/tmp/y.json'));print('MAC mac',len(y['mac']),'takim',len(y['takim']))
for m in y['mac'][:60]:print('MAC',m['lg'],m['h'],m['a'],m['t'],m['p'],'q' if 'q' in m else '-',m.get('qy'))
