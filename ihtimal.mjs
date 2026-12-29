// İhtimaller: node ihtimal.mjs yeni.json (guncelle.mjs'ten sonra). gecmis.json'daki bütün maçları oynatıp takım güçlerini çıkarır (guc.mjs),
// piyasa beklentisi varsa birleştirir. Başlamış maçın ihtimali değişmez.
// 2026 sınavı (futbol, 3718 lig maçı): eski yöntem %51,0; güç modeli %52,7. Piyasa beklentisi olan 5751 maçta güç modeli %53,4; birleşik %54,5.
// W: piyasanın ağırlığı, TS: güç modelinin keskinliği. İkisi de 2025'te seçildi, 2026'da da daha iyi çıktı.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,dist} from './hesap.mjs';
import {EK,LIGEK,KUPEK,BASEK,KABA,HAVUZ,VOLL as VOLA,SPO,SPD} from './ligler.mjs';
import {marj,futbol,fark,dc,Fi,FP,SP} from './guc.mjs';
const VOLL=[...VOLA,...SPD];const V=oku();V.M.push(...V.AZ||[]);const AZ=new Set((V.AZ||[]).map(m=>m[0]));V.AZ=[];const Y=JSON.parse(readFileSync(process.argv[2],'utf8')),G=JSON.parse(readFileSync('gecmis.json','utf8')),now=Date.now(),J=JSON.stringify,W=.9,TS=1.1;
let ek=0;for(const[k,l]of Object.entries(Y.gm||{})){const B=new Map((G[k]??=[]).map((m,i)=>[m[0],i]));for(const m of l){if(!m.slice(4,6).every(Number.isInteger))continue;const i=B.get(m[0]);if(i==null){G[k].push(m);ek++}else G[k][i]=m}G[k]=G[k].filter(m=>now-new Date(m[1]+'Z')<1000*864e5).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0)}
if(Object.values(G).reduce((s,l)=>s+l.length,0)<15000){console.error('gecmis.json eksik');process.exit(1)}
writeFileSync('gecmis.json','{\n'+Object.entries(G).map(([k,v])=>J(k)+':[\n'+v.map(x=>J(x)).join(',\n')+'\n]').join(',\n')+'\n}\n');
// kaynaktan hazır gelen ilk ihtimaller bir kez saklanır
if(!V.HZ){V.HZ={};for(const m of V.M)if(+new Date(m[4])>now&&m[6]===0&&!m[7])V.HZ[m[0]]=m[5]}
V.PZ??={};V.TO??={};V.TG??={};V.MU??={};V.MSIG??={};V.MTOTAL??={};const KUPL={fk:'x-en',lk:'x-en',ck:'x-es',ik:'x-it'},LIG=['en','ch','es','it','de','fr','tr','nl','pt','be','sc','gr','sa'],AVR=['cl','ue','uc'];
// eski liglerin modeli kendi maçlarıyla, ek liglerinki bütün maçlarla kurulur (birlikte kurulunca eski liglerin isabeti biraz düşüyordu)
const sez=t=>new Date(t-181*864e5).getUTCFullYear(),kur=(LIG,KUPL,AVR)=>{const tl={};for(const l of LIG)for(const m of G[l]||[])for(const t of[m[2],m[3]])tl[t+'|'+sez(+new Date(m[1]+'Z'))]=tl[t]=l;
const Lg=(t,z,l)=>tl[t+'|'+sez(z)]||tl[t]||KUPL[l]||'x-av',fm=l=>m=>{const t=+new Date(m[1]+'Z');return{t,lg:l,h:m[2],a:m[3],Lh:Lg(m[2],t,l),La:Lg(m[3],t,l),s:[m[4],m[5]],sut:[m[8],m[9]],is:[m[10],m[11]],n:m[7]}};
const F=futbol([],FP);for(const m of[...LIG,...AVR,...Object.keys(KUPL)].flatMap(l=>(G[l]||[]).map(fm(l))).sort((a,b)=>a.t-b.t))F.isle(m);return{F,Lg}};
const ANA=kur(LIG,KUPL,AVR),TUM=kur([...LIG,...LIGEK],{...KUPL,...HAVUZ},AVR);
const U={};for(const l of['nb','nf','nh','el',...BASEK,...VOLL]){U[l]=fark(SP[l]);for(const m of G[l]||[])U[l].isle({t:+new Date(m[1]+'Z'),h:m[2],a:m[3],s:marj(l,m),n:m[7]})}
const har=(a,b,w,T=1)=>{const q=a.map((v,i)=>v?(v**(1-w)*b[i]**w)**T:0),s=q[0]+q[1]+q[2];return q.map(v=>v/s)};
// sayfadaki gol hesabı (dist) hem maç sonucuna hem 2,5 üst ihtimaline uysun
function uydur(p,o){let b=[1.4,1.1],st=.4;const er=(l,m)=>{const d=dist(l,m);return d.p.reduce((s,v,i)=>s+(v-p[i])**2,0)+(d.over-o)**2};let e=er(...b);while(st>.002){let y=false;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const c=[Math.max(.1,b[0]+i*st),Math.max(.1,b[1]+j*st)],f=er(...c);if(f<e){e=f;b=c;y=true}}if(!y)st/=2}return b.map(v=>+v.toFixed(2))}
// VERİ AZ: piyasa beklentisi ve bu sezonun ortalaması yoksa, iki takımdan birinin bu sezonki maçı da azsa tahmin verilmez. Kuponu yayınlanmış maç geri çekilmez
const KU=existsSync('kupon.json')?Object.entries(JSON.parse(readFileSync('kupon.json','utf8')).G).filter(([g])=>g<=new Date(now-3*36e5).toISOString().slice(0,10)).flatMap(([,l])=>l.flatMap(k=>k.l.map(o=>o.id))):[],PAY=new Set([...KU,...(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')):[]).flatMap(x=>(x.l||[]).map(o=>o.id))]),azK=(m,az)=>az&&!PAY.has(m[0])?AZ.add(m[0]):AZ.delete(m[0]);
const yakM=x=>{const t=+new Date(x.t),d=m=>Math.abs(new Date(m[4])-t);return V.M.filter(m=>m[1]===x.lg&&m[2]===x.h&&m[3]===x.a&&d(m)<3*864e5).sort((a,b)=>d(a)-d(b))[0]};
let n=0,pz=0,oy=0,en=[0];const MD={};
for(const x of Y.mac||[]){const t=+new Date(x.t);if(!x.ki||t<=now)continue;const m=yakM(x);if(!m||+new Date(m[4])<=now||V.R[m[0]])continue;const[h,a,nt]=x.ki,hz=V.HZ[m[0]]?.map(v=>v/100),e0=m[5][0];
  if(U[x.lg]){const z={t,h,a,n:nt};U[x.lg].isle(z);azK(m,!x.o&&!hz&&Math.min(U[x.lg].N[h]||0,U[x.lg].N[a]||0)<(SPO[x.lg]?6:4));const q=U[x.lg].tah(z),v=Math.min(.97,Math.max(.03,Fi(q.mu/SP[x.lg].sig)));V.MU[m[0]]=+q.mu.toFixed(3);V.MSIG[m[0]]=SP[x.lg].sig;V.MTOTAL[m[0]]=+q.t.toFixed(2);const s_=SP[x.lg],b_=s_.ber?Fi((.5-q.mu)/s_.sig)-Fi((-.5-q.mu)/s_.sig):0;let p=[v*(1-b_),b_,(1-v)*(1-b_)];MD[m[0]]=[p,x.o];p=x.o?har(p,x.o,W):hz?har(p,hz,.5):p;m[5]=[+(p[0]*100).toFixed(1),+(p[1]*100).toFixed(1),0];m[5][2]=+(100-m[5][0]-m[5][1]).toFixed(1);if(x.ou&&(x.lg==='nf'||x.lg==='nh'))V.TG[m[0]]=+(q.t*(1-W)+x.ou[0]*W).toFixed(2);if(x.lg==='nb'||BASEK.includes(x.lg))V.TO[m[0]]=+(x.ou?q.t*(1-W)+x.ou[0]*W:q.t).toFixed(1)}
  else{const say=q=>{const z={t,lg:x.lg,h,a,Lh:q.Lg(h,t,x.lg),La:q.Lg(a,t,x.lg),n:nt};q.F.isle(z);return Math.min(q.F.N[h]||0,q.F.N[a]||0)},na=say(ANA),nt_=say(TUM),yn=EK[x.lg]&&x.lg!=='uc'||na<5&&nt_>na,{F,Lg}=yn?TUM:ANA,z={t,lg:x.lg,h,a,Lh:Lg(h,t,x.lg),La:Lg(a,t,x.lg),n:nt};azK(m,!x.o&&!x.q&&!hz&&Math.max(na,nt_)<5);const l=F.tah(z).map(v=>Math.min(4.8,Math.max(.2,v))),d=dc(...l,FP.rho);let p=har(d.p,d.p,0,yn?1:TS),o=d.over;MD[m[0]]=[p,x.o];p=x.o?har(p,x.o,W):x.q?har(p,x.q,x.qy):hz?har(p,hz,.5):p;if(x.o&&x.ou?.[0]===2.5)o=har([o,0,1-o],[x.ou[1],0,1-x.ou[1]],W)[0];
    m[5]=p.map(v=>+(v*100).toFixed(1));m[6]=uydur(p,o);if(m.length>7)m[7]=0}
  if(x.o){V.PZ[m[0]]=1;pz++}else delete V.PZ[m[0]];const f=Math.abs(m[5][0]-e0);oy+=f;if(f>en[0])en=[f,m[0],e0,m[5][0]];n++}
// aralarındaki maçlar: [gün, bugünkü ev sahibi evinde miydi, ev, dep]
const TK={};for(const k in G){const f=['nb','nf','nh','el',...BASEK,...VOLL].includes(k)?k:'f';for(const q of G[k])(TK[f+q[2]]??=[]).push(q)}
const AR={};for(const x of Y.mac||[]){if(!x.ki)continue;const m=yakM(x);if(!m)continue;const[h,a]=x.ki,f=['nb','nf','nh','el',...BASEK,...VOLL].includes(x.lg)?x.lg:'f',l=[...(TK[f+h]||[]).filter(q=>q[3]===a),...(TK[f+a]||[]).filter(q=>q[3]===h)].sort((p,q)=>p[1]<q[1]?1:-1).slice(0,8).map(q=>[q[1].slice(0,10),q[2]===h?1:0,q[4],q[5]]);if(l.length)AR[m[0]]=l}
const ID=new Set(V.M.map(m=>m[0]));let eskiAR={};try{eskiAR=JSON.parse(readFileSync('ara.json','utf8'))}catch(e){}for(const i in eskiAR)if(ID.has(i))AR[i]??=eskiAR[i];writeFileSync('ara.json',J(AR));for(const k of['HZ','PZ','TO','TG','MU','MSIG','MTOTAL'])for(const i in V[k])if(!ID.has(i))delete V[k][i];
// ESPN'den gelen gerçek ondalık oranları model verisinden ayrı sakla.
V.ORAN={};for(const x of Y.mac||[]){const m=yakM(x);if(m&&x.oo)V.ORAN[m[0]]=x.oo}
V.NT={};for(const k of V.KUP)V.NT[k]='Alt lig takımlarında tahmin daha kabadır.';V.NT.hz='Hazırlık maçında kadrolar karışır, tahmin çok kabadır.';for(const k of KABA)if(!V.KUP.includes(k)&&V.LG[k])V.NT[k]='Bu ligin geçmiş verisi az, tahmin daha kabadır.';
for(const m of V.M)if(!(m[5].length===3&&m[5].every(v=>v>=0&&v<=100)&&Math.abs(m[5][0]+m[5][1]+m[5][2]-100)<.4)){console.error('bozuk ihtimal',J(m));process.exit(1)}
V.AZ=V.M.filter(m=>AZ.has(m[0]));V.M=V.M.filter(m=>!AZ.has(m[0]));for(const m of V.AZ)if(!V.R[m[0]])m[5]=[34,33,33];console.log('::notice::Veri az: '+V.AZ.length+' maç, '+V.AZ.map(m=>m[0]).join(' ').slice(0,1500));
// analiz.mjs için: piyasayla birleşmeden önceki model ve piyasa ihtimali
try{const y=q=>q?q.map(v=>+(+v).toFixed(4)):null;writeFileSync('modeller.json',J(Object.fromEntries(Object.entries(MD).filter(([i])=>ID.has(i)&&!AZ.has(i)).map(([i,[s,o]])=>[i,{s:y(s),m:y(o),at:new Date(now).toISOString()}]))))}catch(e){console.log('::warning::modeller.json yazılamadı')}
const sat=v=>Object.keys(v).length?'{\n'+Object.entries(v).map(([k,x])=>J(k)+':'+J(x)).join(',\n')+'\n}':'{}';
// PUAN DURUMU (küçük ligler): sezon geçmişi bütünüyle alınmış liglerin tablosu kendi maçlarından hesaplanır. V.GC: bu ligler. Takım adları spor.json'daki ad listesinden
{const D=existsSync('spor.json')?JSON.parse(readFileSync('spor.json','utf8')):{},SL=existsSync('spor-lig.json')?JSON.parse(readFileSync('spor-lig.json','utf8')):{},sz=t=>new Date(t-181*864e5).getUTCFullYear();V.GC=[];
  for(const[i,q]of Object.entries(D.hs||{})){if(!q[2]||!SL[i])continue;const[k,,,,s]=SL[i],B={},L=(G[k]||[]).filter(m=>sz(+new Date(m[1]+'Z'))===sz(now));if(L.length<20)continue;
    for(const m of L){const uz=/OT/.test(m[6]),[a,b]=[m[4],m[5]];for(const[t,x,y]of[[m[2],a,b],[m[3],b,a]]){const z=k+t.toString(36).toUpperCase().padStart(2,'0'),r=B[z]??={n:0,p:0,g:0,b:0,m:0,f:0};r.n++;r.f+=x-y;const w=x>y;
      if(s==='hok'){if(w){r.g++;r.p+=uz?2:3}else if(uz){r.b++;r.p++}else r.m++}else if(s==='vol'){if(w){r.g++;r.p+=y===2?2:3}else{r.m++;r.p+=x===2?1:0}}else if(s==='hen'||s==='rug'){if(w){r.g++;r.p+=s==='hen'?2:4}else if(x===y){r.b++;r.p+=s==='hen'?1:2}else r.m++}else w?r.g++:r.m++}}
    const yuz=!['hok','vol','hen'].includes(s),T=Object.entries(B).filter(([z])=>V.T[z]||D.ad?.[z]).sort(([,a],[,b])=>(yuz?b.g/b.n-a.g/a.n:b.p-a.p)||b.f-a.f);if(T.length<4||T.length>40)continue;V.GC.push(k);
    T.forEach(([z,r],j)=>{const ad=V.T[z]?.[0]||D.ad[z][0];V.T[z]=[ad,j+1,yuz?0:r.p,r.g,r.b,r.m];V.KIT[z]??=D.ad?.[z]?.[1]||'888 555'})}
  if(V.GC.length)console.log(`Küçük lig tablosu: ${V.GC.length} lig`)}
writeFileSync('veri.js','window.VERI={\n'+Object.entries(V).map(([k,v])=>J(k)+':'+(['T','G','R','CLS','UES','KIT'].includes(k)?sat(v):k==='M'||k==='AZ'?'[\n'+v.map(x=>J(x)).join(',\n')+'\n]':J(v))).join(',\n')+'\n};\n');
console.log(`::notice::İhtimal: ${n} maç hesaplandı, ${pz} tanesi piyasa beklentisiyle; geçmişe ${ek} maç eklendi; ortalama değişim ${(oy/(n||1)).toFixed(1)} puan, en büyük ${en.join(' ')}`);
