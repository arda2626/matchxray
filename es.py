VO={'vaFB': 'Fenerbahçe', 'vaVKB': 'VakıfBank', 'vaTHY': 'Türk Hava Yolları', 'vaECZ': 'Eczacıbaşı', 'vaGS': 'Galatasaray', 'vaARAS': 'Aras Kargo', 'vaNIL': 'Nilüfer Belediyespor', 'vaGOZ': 'Göztepe', 'vaBJK': 'Beşiktaş', 'vaKZB': 'Kuzeyboru', 'vaILB': 'İlbank', 'vaAFY': 'Afyon Belediye Yüntaş', 'vaZER': 'Zeren Spor', 'vaMAN': 'Manisa Büyükşehir', 'vbZRT': 'Ziraat Bankkart', 'vbHLK': 'Halkbank', 'vbFB': 'Fenerbahçe', 'vbGS': 'Galatasaray', 'vbGBZ': 'Gebze Belediyesi', 'vbSTO': 'Spor Toto', 'vbIBB': 'İBB Spor', 'vbALN': 'Alanya Belediyespor', 'vbGAZ': 'Gaziantep Gençlik', 'vbONK': 'Onikişubat Belediye', 'vbSLT': 'Sultanbeyli Belediye', 'vbALT': 'Altekma', 'vbIGK': 'İstanbul Gençlik', 'vbSNG': 'Sungurlu Belediyesi', 'vfLDZ': 'Budowlani Łódź', 'vfRZK': 'Rzeszów', 'vfLKS': 'ŁKS Łódź', 'vfCPO': 'Chemik Police', 'vfOPO': 'UNI Opole', 'vfRAD': 'Radomka Radom', 'vfBYD': 'Pałac Bydgoszcz', 'vfBBK': 'Bielsko-Biała', 'vfKAL': 'MKS Kalisz', 'vfMIE': 'Stal Mielec', 'vfMOG': 'Sokół Mogilno', 'vfWRO': 'Wrocław', 'vdLUK': 'LUK Lublin', 'vdZAW': 'Warta Zawiercie', 'vdWAM': 'Projekt Warszawa', 'vdKED': 'ZAKSA', 'vdRZM': 'Resovia Rzeszów', 'vdBLC': 'SKRA Bełchatów', 'vdKAT': 'GKS Katowice', 'vdSUW': 'Ślepsk Suwałki', 'vdOLS': 'AZS Olsztyn', 'vdGDA': 'Trefl Gdańsk', 'vdARK': 'ChKS Chełm', 'vdLUB': 'Stilon Gorzów', 'vdCZN': 'Norwid Częstochowa', 'vdLWO': 'Barkom Lwów', 'vhSAG': 'Saga Hisamitsu Springs', 'vhOSM': 'Osaka Marvelous', 'vhAAI': 'Aleeza Aichi', 'vhGUN': 'Gunma Green Wings', 'vhHIM': 'Victorina Himeji', 'vhKUR': 'Kurobe Aqua Fairies', 'vhNEC': 'NEC Red Rockets Kawasaki', 'vhAST': 'Astemo Rivale Ibaraki', 'vhPFU': 'PFU Blue Cats', 'vhDSO': 'Denso Airybees', 'vhTOR': 'Toray Arrows Shiga', 'vhAGE': 'Saitama Ageo Medics', 'vhOKA': 'Okayama Seagulls', 'vhARA': 'Aranmare Akita Shonai', 'vgOSB': 'Osaka Bluteon', 'vgWDN': 'Wolfdogs Nagoya', 'vgSUN': 'Suntory Sunbirds Osaka', 'vgSTI': 'Jtekt Stings Aichi', 'vgVOR': 'Voreas Hokkaido', 'vgSAK': 'Nippon Steel Sakai', 'vgTGB': 'Tokyo Great Bears', 'vgTRS': 'Toray Arrows Shizuoka', 'vgHIR': 'Hiroshima Thunders', 'vgHOK': 'Hokkaido Yellow Stars', 'vgVCN': 'Vc Nagano Tridents', 'vgKAG': 'Fragolad Kagoshima', 'vcPGA': 'Perugia', 'vcMOD': 'Modena', 'vcTRE': 'Trentino', 'vcCVA': 'Lube Civitanova', 'vcPIA': 'Piacenza', 'vcVER': 'Verona', 'vcCIS': 'Cisterna', 'vcMZA': 'Monza', 'vcMIL': 'Milano', 'vcCUN': 'Cuneo', 'vcPDP': 'Prata di Pordenone', 'vcPAD': 'Padova'}
import subprocess as S,os,json,base64,io,urllib.request as U,re,sys,unicodedata as D,time
S.run('git clone -q --depth 1 https://github.com/arda2626/matchxray /tmp/m && cp renk.mjs /tmp/m/',shell=True)
S.run([sys.executable,'-m','pip','install','-q','--break-system-packages','pillow'],capture_output=True)
import site,importlib;sys.path.append(site.getusersitepackages());importlib.invalidate_caches();os.chdir('/tmp/m');open('/tmp/y.json','w').write('{}')
K=os.environ.get('FUTBOL_KEY','')
def api(p):
    time.sleep(7);j=json.loads(U.urlopen(U.Request('https://v1.volleyball.api-sports.io/'+p,headers={'x-apisports-key':K})).read());
    if j.get('errors'):print('MAC HATA',p,j['errors'])
    return j.get('response',[])
n=lambda s:set(w for w in re.sub('[^a-z0-9]+',' ',D.normalize('NFD',s.lower().replace('ı','i').replace('ł','l')).encode('ascii','ignore').decode()).split() if len(w)>2 and w not in('volley','volleyball','vc','sir','spor','belediyesi','belediyespor','belediye','women','club'))
C={'Turkey':['va','vb'],'Poland':['vf','vd'],'Japan':['vh','vg'],'Italy':['vc']};E={}
for c,ls in C.items():
    L=api('leagues?country='+c);print('MAC LIG',c,[(l['id'],l['name'],[s['season'] for s in l['seasons']][-3:]) for l in L])
    T={}
    for l in L:
        if re.search(r'2|cup|kupa|serie a2|super ?cup|1\. lig|division',l['name'],re.I) and not re.search('serie a1',l['name'],re.I):continue
        w=bool(re.search('women',l['name'],re.I))
        ss=[s['season'] for s in l['seasons'] if s['season']<=2024]
        if not ss:continue
        for t in api(f"teams?league={l['id']}&season={ss[-1]}"):T[t['id']]=(t['name'],w)
    for k,a in VO.items():
        if k[:2] not in ls:continue
        kad=k[:2] in('va','vf','vh');b=sorted(((len(n(a)&n(t)),-abs(len(t)-len(a)),i,t) for i,(t,w) in T.items() if w==kad),reverse=True)
        if b and b[0][0]>0:E[k]=b[0][2];print('MAC ES',k,a,'=',b[0][3],b[0][2])
        else:print('MAC ESYOK',k,a)
js="import {png,renkler} from './renk.mjs';import {readFileSync} from 'node:fs';const E=JSON.parse(readFileSync('/tmp/e.json'));for(const[k,i]of Object.entries(E)){const r=await fetch(`https://media.api-sports.io/volley/teams/${i}.png`);const p=r.ok&&png(Buffer.from(await r.arrayBuffer()));console.log('MAC VR',k,i,p&&renkler(p)||'-')}"
E.pop('vgHOK',None);json.dump(E,open('/tmp/e.json','w'));open('v.mjs','w').write(js);o=S.run('node v.mjs',shell=True,capture_output=True,text=True);print(o.stdout,'MAC HATA2' if o.stderr else '',o.stderr[-300:])
json.dump({'t'+k:c for k,c in re.findall(r'MAC VR (\S+) \d+ (\w+ \w+)',o.stdout)},open('renk.json','w'))
r=S.run('node renk.mjs /tmp/y.json',shell=True,capture_output=True,text=True);print('MAC',r.stdout[-300:],r.stderr[-600:])
b=base64.b64encode(open('renk.json').read().encode()).decode()
for i in range(0,len(b),3000):print('MAC RK',b[i:i+3000])
from PIL import Image,ImageDraw
V=dict(re.findall(r'MAC VR (\S+) \d+ (\w+ \w+)',o.stdout));o=Image.new('RGB',(1200,864),'#1a1d24');d=ImageDraw.Draw(o)
for i,(k,t) in enumerate(E.items()):
    x,y=i%12*100,i//12*108
    try:
        m=Image.open(io.BytesIO(U.urlopen(f'https://media.api-sports.io/volley/teams/{t}.png').read())).convert('RGBA');m.thumbnail((60,60));o.paste(m,(x+20,y+4),m)
    except Exception as e:pass
    if k in V:
        a,c=V[k].split();d.rectangle((x+14,y+68,x+50,y+90),fill='#'+a);d.rectangle((x+50,y+68,x+86,y+90),fill='#'+c)
    d.text((x+4,y+93),VO[k][:15].encode('ascii','ignore').decode(),fill='white')
Y=json.load(open('/tmp/y.json'))['renk'];s=open('veri.js').read();T=dict(re.findall(r'^"([A-Za-z0-9]+)":\["([^"]+)",',s,re.M));SL={'hockey':['rv','rk','kh','ra'],'basketball':['cf','cx','cd','ce','im','iw']}
i=60
for sp,ls in SL.items():
    for k in [k for k in Y if k[:2] in ls][:18]:
        x,y=i%12*100,i//12*108;i+=1
        try:
            m=Image.open(io.BytesIO(U.urlopen(f'https://media.api-sports.io/{sp}/teams/{int(k[2:],36)}.png').read())).convert('RGBA');m.thumbnail((60,60));o.paste(m,(x+20,y+4),m)
        except Exception as h:pass
        a,c=Y[k].split();z=lambda v:'#'+(v if len(v)==6 else ''.join(w*2 for w in v));d.rectangle((x+14,y+68,x+50,y+90),fill=z(a));d.rectangle((x+50,y+68,x+86,y+90),fill=z(c));d.text((x+4,y+93),T.get(k,k)[:15].encode('ascii','ignore').decode(),fill='white')
q=io.BytesIO();o.save(q,'JPEG',quality=72);b=base64.b64encode(q.getvalue()).decode()
for i in range(0,len(b),3000):print('MAC IM',b[i:i+3000])
