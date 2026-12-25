import subprocess,json,os
sc=lambda *a:subprocess.run(a,capture_output=True,text=True,env={**os.environ,'FUTBOL_KEY':'yok'})
# yedek yol denenir: anahtar bilerek geçersiz, kapalı hesaba sorgu gitmez
json.dump({'mac':[],'sonuc':{},'takim':{},'gm':{}},open('/tmp/y.json','w'))
src=open('dunya.mjs').read().replace("let kal=100,cagri=0","let kal=0,cagri=0");open('dunya_t.mjs','w').write(src)
r=sc('node','dunya_t.mjs','/tmp/y.json')
for l in (r.stdout+r.stderr).split('\n'):
    if l and not l.startswith('skor yok'):print('MAC',l[:500])
print('MAC cakisma',sc('node','-e','''const d=JSON.parse(require("fs").readFileSync("dunya.json"));console.log(Object.keys(d.sl).length,Object.keys(d.sl).filter(i=>i>=5e6).length)''').stdout.strip())
y=json.load(open('/tmp/y.json'));AD={k:v['ad'] for k,v in y['takim'].items()};print('MAC mac',len(y['mac']),'takim',len(y['takim']))
for m in y['mac'][:130]:print('MAC',m['lg'],AD.get(m['h'],m['h']),'-',AD.get(m['a'],m['a']),m['t'],m['p'],'q' if 'q' in m else '-',m.get('qy'))
