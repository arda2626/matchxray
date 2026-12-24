"""Günün maçı için 15 saniyelik dikey tanıtım videosu ve paylaşım yazıları.
Kullanım: python3 video/yap.py ÇIKTI_KLASÖRÜ [maç-id]
Maç verilmezse 5-80 saat içinde başlayacak futbol maçlarından en çok ilgi çekecek olan seçilir; yakın olan önceliklidir.
Videosu yapılan maçlar video/yapilan.json'a yazılır, tekrar seçilmez. İlgi çekecek maç yoksa çıkış kodu 3.
Çıktı: MatchXray-<takımlar>.mp4, kontrol.jpg (bakılacak kareler), yazi.txt (YouTube başlığı, açıklama, X yazısı). Metinlerde bahis, kupon, kazanç sözü kullanılmaz."""
import sys,os,json,subprocess,http.server,threading,functools,re,unicodedata
from playwright.sync_api import sync_playwright as P
from PIL import Image
B=os.path.dirname(os.path.abspath(__file__));D=os.path.abspath(sys.argv[1]);ID=sys.argv[2] if len(sys.argv)>2 else '';SUR=15.0;os.makedirs(D,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.dirname(B)));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
YF=B+'/yapilan.json';YP=json.load(open(YF)) if os.path.exists(YF) else []
SEC='''([id,yp])=>{const X=window.MX,n=Date.now(),L={tr:9,cl:9,ue:7,en:7,es:6.5,it:6,de:5.5,uc:5.5,fr:5,tt:6,ck:5,fk:5,lk:5,ik:4.5,nl:4,pt:4,sa:3.5,ch:3},
  BUY=/^(Galatasaray|Fenerbahçe|Beşiktaş|Trabzonspor|Real Madrid|Barcelona|Atl[eé]tico( Madrid)?|Manchester|Liverpool|Arsenal|Chelsea|Tottenham|Newcastle|Bayern|Borussia Dortmund|Dortmund|Juventus|Inter|Milan|AC Milan|Napoli|Roma|Paris|PSG|Al Nassr|Al Hilal|Ajax|Benfica|Porto)/;
  const l=X.MZ.filter(m=>m.s==='fut'&&!m.az&&!m.x?.s&&!X.fin(m)&&(id?m.id===id:m.t-n>5*36e5&&m.t-n<80*36e5&&!yp.includes(m.id))),pn=m=>(L[m.lg]??1)+[m.h,m.a].filter(k=>BUY.test(X.T[k][0])).length*4-Math.abs(m.p[0]-m.p[2])/25-(m.t-n)/864e5;
  const m=l.sort((a,b)=>pn(b)-pn(a))[0];if(!m||!id&&pn(m)<2.5)return null;const q=m.p.map(Math.floor),o=[0,1,2].sort((a,b)=>m.p[b]-q[b]-(m.p[a]-q[a]));let k=100-q[0]-q[1]-q[2];for(const i of o)if(k-->0)q[i]++;
  const f=(t,o)=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',...o}),g={day:'numeric',month:'long'},sa=f(m.t,{hour:'2-digit',minute:'2-digit'}).replace(':','.');
  return{id:m.id,h:m.h,a:m.a,hn:X.T[m.h][0],an:X.T[m.a][0],p:q,o:Math.min(99,Math.round(X.h.ovr(m)*100)),kg:Math.min(99,Math.round(X.h.bth(m)*100)),st:f(m.t,{weekday:'long'})+' '+sa,lig:X.LG[m.lg],gn:X.LG[m.lg]+', '+f(m.t,g),tar:f(n,g),puan:pn(m)}}'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1920},timezone_id='Europe/Istanbul',locale='tr-TR');hata=[];g.route('**/*',lambda r:r.continue_() if r.request.url.startswith(U) else r.abort());g.on('pageerror',lambda e:hata.append(str(e)))
    g.goto(U);g.wait_for_function('!!(window.MX&&MX.shirt)');M=g.evaluate(SEC,[ID,YP])
    if not M:print('Uygun maç yok');sys.exit(3)
    print(M);g.add_script_tag(path=B+'/sahne.js');g.evaluate('m=>kur(m)',M)
    ks=[]
    for i,t in enumerate([1.6,3.2,5.0,7.2,9.9,13]):
        g.evaluate('t=>ciz(t)',t);y=f'{D}/_k{i}.jpg';g.screenshot(path=y,type='jpeg',quality=85);ks.append(Image.open(y).resize((432,768)))
    k=Image.new('RGB',(1296,1536))
    for i,x in enumerate(ks):k.paste(x,(i%3*432,i//3*768));os.remove(f'{D}/_k{i}.jpg')
    k.save(D+'/kontrol.jpg',quality=88)
    # adlar kutuya sığıyor mu
    print('taşan ad:',g.evaluate("[...document.querySelectorAll('#v .n')].filter(e=>e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+12).map(e=>e.textContent)"))
    sl=lambda s:re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFD',s.lower().replace('ı','i')).encode('ascii','ignore').decode()).strip('-')
    ad=f"{D}/MatchXray-{sl(M['hn'])}-{sl(M['an'])}.mp4";gv=D+'/_g.mp4';ws=D+'/_s.wav'
    subprocess.run([sys.executable,B+'/ses.py',ws],check=True)
    f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',gv],stdin=subprocess.PIPE)
    for i in range(int(SUR*30)):g.evaluate('t=>ciz(t)',i/30);f.stdin.write(g.screenshot(type='jpeg',quality=92))
    f.stdin.close();assert f.wait()==0
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',gv,'-i',ws,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',ad],check=True);os.remove(gv);os.remove(ws)
et='#'+re.sub(r'[^0-9A-Za-zÇĞİÖŞÜçğıöşü]','',M['lig'].title());h,a,q=M['hn'],M['an'],M['p']
open(D+'/yazi.txt','w').write(f"""YOUTUBE BAŞLIĞI
{h} - {a}: Bu maçı kim alır? #shorts

YOUTUBE AÇIKLAMASI
xRay'in tahmini: {h} %{q[0]}, beraberlik %{q[1]}, {a} %{q[2]}. Sen ne diyorsun?
Bütün maçlar: matchxray.app
18+ | İstatistik tahminidir, bahis tavsiyesi değildir.
#shorts #futbol {et}

X YAZISI
⚽ {h} - {a}
🕒 {M['st']}, {M['lig']}

{h} %{q[0]}
Beraberlik %{q[1]}
{a} %{q[2]}

Sence kim alır? 👇
matchxray.app
🔞 Tahmindir, bahis tavsiyesi değildir.

#MatchXray {et}
""")
print('hata:',hata,'|',ad,os.path.getsize(ad))
json.dump((YP+[M['id']])[-200:],open(YF,'w'))
