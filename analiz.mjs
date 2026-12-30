// Bağımsız maç öncesi analiz: node analiz.mjs (ihtimal.mjs ve tenis.mjs'ten sonra) → analiz.json
// Modelleri karşılaştırır, veri kalitesini puanlar, kendi isabetini ölçer. Veri uydurmaz: olmayan bilgi null ya da "eksik"tir.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {maclar,ihtimal,tekSec,tuttu,fit,TBN} from './hesap.mjs';
import {LIGEK,KUPEK,HAVUZ,BASEK,VOLL,SPD} from './ligler.mjs';
import {marj,futbol,fark,dc,Fi,FP,SP} from './guc.mjs';

const SAAT=36e5,GUN=864e5,yuv=(v,n=4)=>+v.toFixed(n),sinir=v=>Math.max(0,Math.min(100,Math.round(v)));
export const KAPSAM={
  fut:{var:['gol','son maçlar','isabetli şut (bazı ligler)','piyasa (bazı maçlar)','sakatlık (bazı ligler)'],yok:['xG','kadro gücü','ilk 11','topa sahip olma modeli','yorgunluk','hakem']},
  bas:{var:['sayı','üst üste maç günü','piyasa (bazı maçlar)','NBA sakatlık'],yok:['tempo','hücum/savunma verimliliği','oyuncu etkisi','dakika kısıtlaması']},
  ame:{var:['sayı','piyasa (bazı maçlar)','sakatlık'],yok:['EPA','DVOA','QB etkisi','yard verisi']},
  hok:{var:['gol','üst üste maç günü','piyasa (bazı maçlar)','sakatlık'],yok:['başlangıç kalecisi','xG','Corsi/Fenwick','power play']},
  vol:{var:['set ve sayı farkı'],yok:['servis','blok','hücum yüzdesi','sakatlık','piyasa']},
  hen:{var:['skor'],yok:['atak istatistiği','sakatlık','piyasa']},
  bey:{var:['skor'],yok:['başlangıç atıcısı','vuruş istatistikleri','sakatlık','piyasa']},
  rug:{var:['skor'],yok:['alan hâkimiyeti','sakatlık','piyasa']},
  afl:{var:['skor'],yok:['oyuncu istatistiği','sakatlık','piyasa']},
  mma:{var:[],yok:['dövüşçü istatistiği','sakatlık','piyasa']},
  ten:{var:['oyuncu gücü (Elo)','son maçlar'],yok:['servis/karşılama istatistiği','zemin','sakatlık','yorgunluk','piyasa','benzer maç arşivi']}};

// ---- ölçüler (p: [ev, beraberlik, dep] 0..1, r: 0|1|2) ----
export const brier=(p,r)=>p.reduce((s,v,i)=>s+(v-(i===r))**2,0);
export const logKayip=(p,r)=>-Math.log(Math.max(.001,p[r]));
const enB=p=>p.indexOf(Math.max(...p)),sonucu=s=>s[0]>s[1]?0:s[0]===s[1]?1:2;
export function olc(L){ // L: [{p,r,b}] b: taban olasılığı
  const n=L.length,o=f=>yuv(L.reduce((s,x)=>s+f(x),0)/n),kova={};
  for(const x of L){const m=Math.max(...x.p),k=Math.min(90,Math.floor(m*10+1e-9)*10),z=kova[k]??=[k,0,0,0];z[1]++;z[2]+=+(enB(x.p)===x.r);z[3]+=m}
  return{n,isabet:o(x=>+(enB(x.p)===x.r)),brier:o(x=>brier(x.p,x.r)),log:o(x=>logKayip(x.p,x.r)),ort:o(x=>Math.max(...x.p)),
    kova:Object.values(kova).sort((a,b)=>a[0]-b[0]).map(([k,n,d,t])=>[k,n,yuv(d/n,3),yuv(t/n,3)]),
    taban:{isabet:o(x=>+(enB(x.b)===x.r)),brier:o(x=>brier(x.b,x.r)),log:o(x=>logKayip(x.b,x.r))}}}

// ---- güç modelini gecmis.json üzerinde oynatır; her maçın ihtimali yalnızca önceki maçlardan çıkar ----
const KUPL={fk:'x-en',lk:'x-en',ck:'x-es',ik:'x-it'},LIG=['en','ch','es','it','de','fr','tr','nl','pt','be','sc','gr','sa'],AVR=['cl','ue','uc'];
const sez=t=>new Date(t-181*GUN).getUTCFullYear(),zaman=m=>+new Date(m[1]+'Z');
export function oynat(G,SPR,sinirT){
  const S=sporlar(SPR),H=[],eski=l=>(G[l]||[]).filter(m=>zaman(m)+3*SAAT<sinirT&&Number.isInteger(m[4])&&Number.isInteger(m[5]));
  const ana=[...LIG,...AVR,...Object.keys(KUPL)];
  const futKur=(ligler,kupl,yaz)=>{const tl={};for(const l of ligler)for(const m of eski(l))for(const t of[m[2],m[3]])tl[t+'|'+sez(zaman(m))]=tl[t]=l;
    const Lg=(t,z,l)=>tl[t+'|'+sez(z)]||tl[t]||kupl[l]||'x-av',F=futbol([],FP);
    for(const x of[...new Set([...ligler,...AVR,...Object.keys(kupl)])].flatMap(l=>eski(l).map(m=>({t:zaman(m),lg:l,h:m[2],a:m[3],Lh:Lg(m[2],zaman(m),l),La:Lg(m[3],zaman(m),l),s:[m[4],m[5]],sut:[m[8],m[9]],is:[m[10],m[11]],n:m[7]}))).sort((a,b)=>a.t-b.t))F.isle(x,yaz)};
  const futYaz=(sec,T)=>(x,l,n)=>{if(n<5||!sec(x.lg))return;const d=dc(...l.map(v=>Math.min(4.8,Math.max(.2,v))),FP.rho);let p=d.p.map(v=>v**T);const s=p[0]+p[1]+p[2];H.push({s:'fut',lg:x.lg,t:x.t,p:p.map(v=>v/s),sk:x.s,l})};
  futKur(LIG,KUPL,futYaz(l=>ana.includes(l),1.1));
  futKur([...LIG,...LIGEK],{...KUPL,...HAVUZ},futYaz(l=>!ana.includes(l),1));
  for(const l in G){const s=S[l];if(!s||s==='fut'||!SP[l])continue;const U=fark(SP[l]),ham=new Map();
    for(const m of eski(l)){const x={t:zaman(m),h:m[2],a:m[3],s:marj(l,m),n:m[7]};ham.set(x,[m[4],m[5]]);U.isle(x,(y,z,n)=>{if(n<5)return;H.push({s,lg:l,t:y.t,p:uclu(z.mu,SP[l].sig,SP[l].ber),sk:ham.get(y),mu:z.mu,tt:z.t})})}}
  return H.sort((a,b)=>a.t-b.t)}
export const uclu=(mu,sig,ber)=>{const v=Math.min(.97,Math.max(.03,Fi(mu/sig))),b=ber?Fi((.5-mu)/sig)-Fi((-.5-mu)/sig):0;return[v*(1-b),b,(1-v)*(1-b)]};
const sporlar=SPR=>Object.fromEntries(Object.entries(SPR).flatMap(([k,v])=>v[1].map(l=>[l,k])));

// ---- benzer geçmiş maçlar ----
export function benzer(H,{s,lg,p,k},once,tol=.03){
  const L=H.filter(x=>x.s===s&&x.t+3*SAAT<once&&x.p.every((v,i)=>Math.abs(v-p[i])<=tol)),ayni=L.filter(x=>x.lg===lg),Q=ayni.length>=60?ayni:L;
  return Q.length<40?null:[yuv(Q.filter(x=>tuttu(x.sk,k)).length/Q.length),Q.length]}

// aynı eşleşme kuralı, bütün sonuç dağılımıyla: [maç, ev/ilk, beraberlik, dep, 3+ gol, iki takım da gol, ortalama toplam, aynı lig mi, en eski yıl]
export function benzerDagilim(H,{s,lg,p},once,tol=.03){
  const L=H.filter(x=>x.s===s&&x.t+3*SAAT<once&&x.p.every((v,i)=>Math.abs(v-p[i])<=tol)),ayni=L.filter(x=>x.lg===lg),Q=ayni.length>=60?ayni:L,n=Q.length;if(n<40)return null;
  const o=f=>Math.round(1000*Q.filter(x=>f(x.sk)).length/n)/10;return[n,o(k=>k[0]>k[1]),o(k=>k[0]===k[1]),o(k=>k[0]<k[1]),s==='fut'?o(k=>k[0]+k[1]>2):null,s==='fut'?o(k=>k[0]&&k[1]):null,yuv(Q.reduce((a,x)=>a+x.sk[0]+x.sk[1],0)/n,1),Q===ayni?1:0,new Date(Math.min(...Q.map(x=>x.t))).getUTCFullYear()]}

// ---- puanlar ----
export const farkPuan=l=>{const v=l.filter(x=>x!=null);return v.length<2?null:yuv((Math.max(...v)-Math.min(...v))*100,1)};
// veri = model ayrımı 25 + piyasa 25 + geçmiş maç 30·min(1,az olan takımın maçı/10) + sakatlık listesi (takım başı 5) + benzer 10
export const veriPuani=v=>sinir((v.model?25:0)+(v.piyasa?25:0)+30*Math.min(1,v.mac/10)+5*v.liste+(v.benzer?10:0));
// guven: tahmin ihtimalinden ayrıdır, hesaba ne kadar güvenildiğini söyler. 100 − 2·max(0, fark−4) − 0,5·(100−veri) − min(15, 3·seçilen tarafın eksik oyuncusu); ikinci bir görüş yoksa 10 puan daha düşer
export const guvenPuani=(p,fk,veri,eksik=0)=>sinir(100-2*Math.max(0,(fk??0)-4)-.5*(100-veri)-Math.min(15,3*eksik)-(fk==null?10:0));
export const riskAdi=(p,g)=>p>=.75&&g>=65?'Düşük':p>=.55&&g>=45?'Orta':'Yüksek';

// gerçek fiyat: yalnızca 3 saatten yeni V.ORAN; beklenen değer = p·oran − 1
export function deger(o,k,p,now){
  if(!o||!(now-o.updatedAt<3*SAAT))return null;let f=null;
  if(/^[012]$/.test(k))f=o.moneyline?.[+k];else{const c={ust:[2.5,'over'],a2:[2.5,'under'],o1:[1.5,'over'],a3:[3.5,'under']}[k];if(c&&o.total?.line===c[0])f=o.total[c[1]]}
  return f>1?yuv(p*f-1,3):null}
// modeller.json yoksa: 24 saatten yeni para çizgisinden piyasa ihtimali (oran.mjs'teki üs düzeltmesi)
function oranPiyasa(o,fut,now){const q=o?.moneyline;if(!q||!(now-o.updatedAt<GUN)||!(q[0]>1&&q[2]>1)||fut&&!(q[1]>1))return null;
  const p=q.map(v=>v>1?1/v:0),t=p[0]+p[1]+p[2];if(!(t>=1&&t<1.25))return null;let a=1,b=1.6,k=1;for(let j=0;j<30;j++){k=(a+b)/2;p.reduce((s,v)=>s+(v?v**k:0),0)>1?a=k:b=k}
  const r=p.map(v=>v?v**k:0),s=r[0]+r[1]+r[2];return r.map(v=>v/s)}

// seçilen pazarın, verilen [ev,ber,dep] üçlüsündeki ihtimali (gol pazarları sitenin fit() yöntemiyle)
export function pazar(t,m,k,piyasa){
  if(/^[012]$/.test(k))return t[+k];if(/^d/.test(k))return t[1]+t[+k[1]];
  if(m.s!=='fut')return null;const p=t.map(v=>v*100),[q]=maclar({SP:{fut:['',[m.lg]]},M:[[m.id,m.lg,m.h,m.a,new Date(m.t).toISOString(),p,fit(p)]],G:{},PZ:piyasa?{[m.id]:1}:{}});return ihtimal(q,k)}

const AD=(k,h,a)=>({0:h+' kazanır',1:'Beraberlik',2:a+' kazanır',d0:h+' yenilmez',d2:a+' yenilmez',ust:'2,5 gol üstü',a2:'2,5 gol altı',kg:'Karşılıklı gol',o1:'1,5 gol üstü',a3:'3,5 gol altı'})[k];

// ---- takımın son 365 gündeki maç sayısı (takim.json: kaynak numarası → takım) ----
const AYRI=['nb','nf','nh','el',...BASEK,...VOLL,...SPD];
function macSayisi(G,I,now){const n={};for(const l in G)for(const m of G[l])if(zaman(m)<now&&zaman(m)>now-365*GUN)for(const t of[m[2],m[3]]){const k=(AYRI.includes(l)?l:'f')+t;n[k]=(n[k]||0)+1}
  const c={};for(const[i,k]of Object.entries(I||{}))if(n[i])c[k]=Math.max(c[k]||0,n[i]);return c}

// ---- performans: m[5] maç başlamadan donan ihtimaller; taban: ligin o güne kadarki sonuç sıklıkları (+1) ----
export function performans(V,G){
  const S=sporlar(V.SP),R={},say={};const liste=(k,L)=>say[k]??=L.filter(m=>Number.isInteger(m[4])&&Number.isInteger(m[5])).map(m=>[zaman(m),sonucu([m[4],m[5]])]);
  const spor={};const tumu=[];
  for(const m of V.M){const r=V.R[m[0]],s=S[m[1]];if(!r||!s)continue;const t=+new Date(m[4]),sum=m[5][0]+m[5][1]+m[5][2];if(!(sum>0))continue;
    const say_=L=>{const c=[0,0,0];let n=0;for(const[z,x]of L)if(z+3*SAAT<t){c[x]++;n++}return{c,n}};
    let q=say_(liste(m[1],G[m[1]]||[]));if(q.n<30)q=say_(spor[s]??=liste('spor-'+s,Object.entries(G).filter(([l])=>S[l]===s).flatMap(([,L])=>L)));
    const iki=s!=='fut'&&!m[5][1],c=q.c.map((v,i)=>iki&&i===1?0:v+1),tc=c[0]+c[1]+c[2];
    const x={s,lg:m[1],p:m[5].map(v=>v/sum),r:sonucu(r),b:c.map(v=>v/tc)};tumu.push(x)}
  const grup=f=>tumu.reduce((o,x)=>((o[f(x)]??=[]).push(x),o),{});
  const P={toplam:tumu.length?olc(tumu):null,spor:{},lig:{},uyari:[]};
  for(const[k,L]of Object.entries(grup(x=>x.s)))P.spor[k]=olc(L);
  for(const[k,L]of Object.entries(grup(x=>x.lg)))if(L.length>=15){const{kova,...o}=olc(L);P.lig[k]=o}
  for(const tur of['spor','lig'])for(const[k,o]of Object.entries(P[tur]))if(o.n>=30&&(o.brier>o.taban.brier||o.log>o.taban.log))P.uyari.push(`${tur} ${k}: tabandan kötü (n=${o.n})`);
  return P}

// ---- ana hesap. D: {V,T,saha,eksik,G,modeller,takim,tguc,dunya} ----
export function analiz(D,now=Date.now()){
  const{V,T,saha,G}=D,MD=D.modeller||{},S=sporlar(V.SP),az=new Set((V.AZ||[]).map(m=>m[0])),ip=new Set(V.iptal||[]);
  const pencere=m=>{const t=+new Date(m[4]);return t>now&&t<=now+96*SAAT&&!az.has(m[0])&&!ip.has(m[0])};
  const secili=V.M.filter(m=>pencere(m)&&!V.R[m[0]]&&S[m[1]]);
  const dunya=new Set(Object.values(D.dunya||{}).map(x=>x[0])); // bu liglerde dış kaynak tahmini karışmış olabilir
  const H=oynat(G,V.SP,now),say=macSayisi(G,D.takim?.I,now),ek=D.eksik&&now-new Date(D.eksik.at)<7*GUN?D.eksik.S:null;
  const sahaYeni=saha&&now-new Date(saha.at)<2*GUN,M={},BZ={};
  for(const m of maclar({...V,M:secili})){
    const sec=tekSec(m);if(!sec)continue;const{k,p}=sec,o=V.ORAN?.[m.id],md=MD[m.id],eksik=[],kaynak=[];
    // modelin kendi üçlüsü: modeller.json; yoksa fark sporlarında MU/MSIG; yoksa piyasa hiç karışmamışsa sayfadaki ihtimal
    let ms=md?.s||null;
    if(!ms&&m.s!=='fut'&&V.MU?.[m.id]!=null&&V.MSIG?.[m.id])ms=uclu(V.MU[m.id],V.MSIG[m.id],SP[m.lg]?.ber);
    if(!ms&&D.dunya&&!dunya.has(m.lg)&&!V.PZ?.[m.id]&&!V.HZ?.[m.id]&&!m.est)ms=m.p.map(v=>v/100);
    const mp=md?.m||oranPiyasa(o,m.s==='fut',now);
    const pm=ms?pazar(ms,m,k,false):null,pp=mp?pazar(mp,m,k,true):null,bz=ms?benzer(H,{s:m.s,lg:m.lg,p:ms,k},now):null;
    if(ms)kaynak.push('güç modeli');else eksik.push('model ayrımı');
    if(mp)kaynak.push(md?.m?'piyasa':'piyasa');else eksik.push('piyasa');
    if(ms){const b=benzerDagilim(H,{s:m.s,lg:m.lg,p:ms},now);if(b)BZ[m.id]=b}
    if(bz)kaynak.push('geçmiş maçlar');else eksik.push('benzer maç');
    const mac=Math.min(say[m.h]||0,say[m.a]||0);if(mac<10)eksik.push(mac?'takım geçmişi az':'takım geçmişi');
    const taraf=/^d?0$/.test(k)?m.h:/^d?2$/.test(k)?m.a:null;
    const liste=t=>{const a=sahaYeni?saha.S?.[t]:null,b=ek?.[t];return a||b?[...(a||[]).filter(x=>x[1]!=='Günlük takipte'),...(b||[])]:null},sus=t=>sahaYeni?saha.C?.[t]?.length||0:0;
    const l=[liste(m.h),liste(m.a)],nl=l.filter(Boolean).length,kayip=taraf?(liste(taraf)?.length||0)+sus(taraf):0;
    if(nl<2)eksik.push(nl?'sakatlık (tek takım)':'sakatlık');else kaynak.push('sakatlık listesi');
    const veri=veriPuani({model:!!ms,piyasa:!!mp,mac,liste:nl,benzer:!!bz}),fk=farkPuan([pm,pp,bz?.[0]??null]),guven=guvenPuani(p,fk,veri,kayip),d=deger(o,k,p,now);
    if(d!=null)kaynak.push('güncel oran');
    const alt=(m.s==='fut'?Object.keys(TBN):['0','2']).filter(x=>x!==k&&(m.s!=='fut'||!(ihtimal(m,'ust')>=.5?['a2','a3']:['ust','kg']).includes(x))).map(x=>[AD(x,V.T[m.h]?.[0]||m.h,V.T[m.a]?.[0]||m.a),yuv(ihtimal(m,x),3)]).filter(x=>x[1]<=.95).sort((a,b)=>b[1]-a[1]).slice(0,2);
    M[m.id]={s:m.s,lg:m.lg,t:new Date(m.t).toISOString().slice(0,16)+'Z',k,p:yuv(p,3),md:{model:pm==null?null:yuv(pm,3),piyasa:pp==null?null:yuv(pp,3),benzer:bz&&[yuv(bz[0],3),bz[1]]},fark:fk,guven,veri,risk:riskAdi(p,guven),d,eksik,alt,kaynak,at:V.at}}
  // tenis: tek model oyuncu gücü; piyasa, sakatlık ve benzer maç arşivi yok
  for(const m of T?.M||[]){if(!pencere(m)||T.R?.[m[0]])continue;const k=m[5][0]>=m[5][2]?'0':'2',p=m[5][+k]/100,ad=i=>T.T[m[i]]?.[0]||m[i],mac=Math.min(D.tguc?.P?.[m[2]]?.n||0,D.tguc?.P?.[m[3]]?.n||0);
    const veri=veriPuani({model:true,piyasa:false,mac:mac/2,liste:0,benzer:false}),guven=guvenPuani(p,null,veri);
    M[m[0]]={s:'ten',lg:m[1],t:m[4],k,p:yuv(p,3),md:{model:yuv(p,3),piyasa:null,benzer:null},fark:null,guven,veri,risk:riskAdi(p,guven),d:null,eksik:['piyasa','benzer maç','sakatlık','zemin',...(mac<20?['oyuncu geçmişi az']:[])],alt:[[ad(k==='0'?3:2)+' kazanır',yuv(1-p,3)]],kaynak:['oyuncu gücü'],at:V.at}}
  return{at:new Date(now).toISOString().slice(0,16)+'Z',surum:'2027.1',KAPSAM,M,P:performans(V,G),BZ}}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const win=(f,d=null)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8').replace(/^window\.\w+=/,'').replace(/;\s*$/,'')):d;
  const A=analiz({V:win('veri.js'),T:win('tenis.js'),saha:win('saha.js'),eksik:win('eksik.js'),G:win('gecmis.json'),modeller:win('modeller.json',{}),takim:win('takim.json'),tguc:win('tenis-guc.json'),dunya:win('dunya-lig.json')});
  const sat=o=>'{\n'+Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}';
  const cikti='{"at":'+JSON.stringify(A.at)+',"surum":"2027.1","KAPSAM":'+JSON.stringify(A.KAPSAM)+',\n"M":'+sat(A.M)+',\n"P":'+JSON.stringify(A.P)+'}\n';
  writeFileSync('analiz.json',cikti);writeFileSync('benzer.json','{"at":'+JSON.stringify(A.at)+',\n"M":'+sat(A.BZ)+'}\n');console.log(`Analiz: ${Object.keys(A.M).length} maç, ${(Buffer.byteLength(cikti)/1024).toFixed(0)} KB, ${A.P.uyari.length} uyarı`)}
