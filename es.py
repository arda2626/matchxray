import subprocess as S,os,json,base64,io,urllib.request as U,re
S.run('git clone -q --depth 1 https://github.com/arda2626/matchxray /tmp/m && cp renk.mjs /tmp/m/',shell=True)
import sys;p=S.run([sys.executable,'-m','pip','install','-q','--break-system-packages','pillow'],capture_output=True,text=True)
if p.returncode:print('MAC HATA pip',p.stderr[-300:].replace('\n',' '));S.run('sudo apt-get install -y -q python3-pil >/dev/null 2>&1',shell=True)
import site,importlib;sys.path.append(site.getusersitepackages());importlib.invalidate_caches();os.chdir('/tmp/m');open('/tmp/y.json','w').write('{}')
r=S.run('node renk.mjs /tmp/y.json',shell=True,capture_output=True,text=True);print('MAC',r.stdout[-300:],r.stderr[-600:])
R=open('renk.json').read();Y=json.load(open('/tmp/y.json'))['renk']
b=base64.b64encode(R.encode()).decode()
for i in range(0,len(b),3000):print('MAC RK',b[i:i+3000])
try:
    from PIL import Image,ImageDraw
    I=json.load(open('takim.json'))['I'];no={v:k for k,v in I.items() if k[0]=='f'}
    s=open('veri.js').read();T=dict(re.findall(r'^"([A-Za-z0-9]+)":\["([^"]+)",',s,re.M))
    L=[k for k in Y if k in no and int(no[k][1:])>1e7];L=sorted(L,key=lambda k:(k[:2]!='tt',hash(k)%997))[:120]
    o=Image.new('RGB',(1200,1080),'#1a1d24');d=ImageDraw.Draw(o)
    for i,k in enumerate(L):
        x,y=i%12*100,i//12*108
        try:o.paste(*(lambda m:(m,(x+20,y+4),m))(Image.open(io.BytesIO(U.urlopen(f'https://media.api-sports.io/football/teams/{int(no[k][1:])-10**7}.png').read())).convert('RGBA').resize((60,60))))
        except Exception as e:pass
        a,c=Y[k].split()
        h=lambda z:'#'+(z if len(z)==6 else ''.join(q*2 for q in z))
        d.rectangle((x+14,y+68,x+50,y+90),fill=h(a));d.rectangle((x+50,y+68,x+86,y+90),fill=h(c));d.text((x+4,y+93),T.get(k,k)[:15].encode('ascii','ignore').decode(),fill='white')
    q=io.BytesIO();o.save(q,'JPEG',quality=72);b=base64.b64encode(q.getvalue()).decode()
    for i in range(0,len(b),3000):print('MAC IM',b[i:i+3000])
except Exception as e:
    import traceback;print('MAC HATA',traceback.format_exc()[-500:].replace('\n',' | '))
for k,v in list(json.loads(R).items()):
    if v[0]=='-':print('MAC YOK',k,end=' ')
