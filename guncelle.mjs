// Günlük veri güncellemesi: node guncelle.mjs yeni.json
// yeni.json: {"sonuc":{"maç kimliği":[ev,dep]},
//  "puan":{"trGS":[sıra,puan,G,B,M]} (ABD sporları ve EuroLeague: [sıra,0,G,B ya da uzatma yenilgisi,M]),
//  "cl":{"trGS":[sıra,puan,G,B,M]}, "gol":{"trGS":[maç,attığı,yediği]} (nb ve el için toplam sayılar; alt/üst bundan hesaplanır), "not":{"pt":"açıklama ya da boş"},
//  "ue": Avrupa Ligi puanı, cl ile aynı biçimde. Kupalarda (V.KUP) sonuç lig karnesine işlenmez.
//  "takim":{"clXYZ":{"ad":"...","renk":"d8001c fff"}},
//  "mac":[{"lg":"nb","h":"nbBOS","a":"nbMIA","t":"2026-12-25T19:30Z","p":[ev,beraberlik,dep]}]}
// p yoksa ihtimal takım karnelerinden hesaplanır (kaba); iki sonuçlu sporlarda beraberlik 0 yazılır.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {oku,dist,Fi} from './hesap.mjs';
import {EK,KUPEK,VOL,DK,SPO} from './ligler.mjs';
const V=oku('veri.js',1);V.M.push(...V.AZ||[]);const AZ0=new Set((V.AZ||[]).map(m=>m[0]));V.AZ=[];const Y=JSON.parse(readFileSync(process.argv[2],'utf8')),hata=[],int=v=>Number.isInteger(v)&&v>=0,by=()=>Object.fromEntries(V.M.map(m=>[m[0],m]));
// ek ligler sayfanın listelerine işlenir; YB: canlı skor yolu ve X etiketi
const dv=new Set([...V.M.map(m=>m[1]),...(Y.mac||[]).map(m=>m.lg)]);for(const k of DK)if(!dv.has(k)){delete V.LG[k];delete V.NT[k];V.SP.fut[1]=V.SP.fut[1].filter(x=>x!==k);V.KUP=V.KUP.filter(x=>x!==k)}
for(const k in EK){if(DK.has(k)&&!dv.has(k))continue;V.LG[k]=EK[k][1];const s=EK[k][4]==='bas'?'bas':'fut';if(!V.SP[s][1].includes(k))V.SP[s][1].push(k);if(EK[k][4]==='kupa'&&!V.KUP.includes(k))V.KUP.push(k)}
V.SP.vol??=['Voleybol',[]];for(const k in VOL){V.LG[k]=VOL[k][0];if(!V.SP.vol[1].includes(k))V.SP.vol[1].push(k);if(VOL[k][3]&&!V.KUP.includes(k))V.KUP.push(k)}
for(const[k,a]of[['hok','Buz hokeyi'],['hen','Hentbol'],['bey','Beyzbol'],['rug','Rugby'],['afl','Avustralya futbolu'],['mma','UFC']])V.SP[k]??=[a,[]];for(const k in SPO){const s=V.SP[SPO[k][3]][1];if(!dv.has(k)){delete V.LG[k];delete V.NT[k];const i=s.indexOf(k);if(i>=0)s.splice(i,1);continue}V.LG[k]=SPO[k][0];if(!s.includes(k))s.push(k)}
// Türkiye'nin öbür ligleri ve kupası en üstte dursun
{const on=[...DK].filter(k=>V.LG[k]&&EK[k][2]==='🇹🇷'),s=['tr',...on,...Object.keys(V.LG).filter(k=>k!=='tr'&&!on.includes(k))];V.LG=Object.fromEntries(s.map(k=>[k,V.LG[k]]));V.SP.fut[1].sort((a,b)=>s.indexOf(a)-s.indexOf(b))}
V.YB=Object.fromEntries(Object.entries(EK).filter(([k])=>!DK.has(k)||dv.has(k)).map(([k,v])=>[k,[v[0],v[3],v[2]]]).concat(Object.entries(VOL).map(([k,v])=>[k,['',v[2],v[1]]]),Object.entries(SPO).filter(([k])=>dv.has(k)).map(([k,v])=>[k,['',v[2],v[1]]])));
const spor=Object.fromEntries(Object.entries(V.SP).flatMap(([k,v])=>v[1].map(l=>[l,k]))),lig=k=>/^[A-Z]/.test(k)?'en':k.slice(0,2);
for(const[k,v]of Object.entries(Y.takim||{})){if(!/^([a-z]{2})?[A-Z0-9]{2,5}$/.test(k)||!v.ad||!/^[0-9a-f]{3,6} [0-9a-f]{3,6}$/.test(v.renk||''))hata.push('takım '+k);else{V.T[k]??=[v.ad,0,0,0,0,0];V.KIT[k]??=v.renk}}
// kaynağın renk vermediği takımların forması (renk.mjs)
for(const[k,v]of Object.entries(Y.renk||{}))if(V.T[k]&&/^[0-9a-f]{3,6} [0-9a-f]{3,6}$/.test(v))V.KIT[k]=v;
// yeni sonuç takımların karnesine de işlenir; aşağıdaki puan, cl ve gol kayıtları verildiyse onların yerine geçer
V.UES??={};V.KUP??=[];const GRUP={cl:V.CLS,ue:V.UES};
const isle=(m,[x,y])=>{if(V.KUP.includes(m[1]))return;const f=spor[m[1]]==='fut',gr=GRUP[m[1]];[[m[2],x,y],[m[3],y,x]].forEach(([k,a,b])=>{const t=gr?gr[k]:V.T[k],o=gr?1:2;if(!t)return;t[o+(a>b?1:a===b?2:3)]++;if(f)t[o]+=a>b?3:a===b?1:0;if(!gr&&V.G[k])V.G[k]=[V.G[k][0]+1,V.G[k][1]+a,V.G[k][2]+b]})};
// nöbetçinin bulduğu saat ve sonuçlar kalıcı veriye işlenir (nobet.mjs)
let NB={};try{NB=JSON.parse(readFileSync('nobet.json','utf8'))}catch(e){}Y.saat={...NB.s,...Y.saat};Y.sonuc={...Object.fromEntries(Object.entries(NB.r||{}).filter(([k])=>by()[k])),...Y.sonuc};
// maç bizdeki saatten farklı saatte oynandıysa önce saati düzeltilir; yoksa sonucu atlanır, maç da kaynaktan çıktığı için silinirdi
for(const[k,t]of Object.entries(Y.saat||{})){const m=by()[k];if(m&&!V.R[k])m[4]=t}
// saati değişen maçın sonucu bizdeki saatten önce gelebilir: o sonuç atlanır, bütün güncelleme durmaz
for(const[k,v]of Object.entries(Y.sonuc||{})){const m=by()[k];if(m&&Date.now()<+new Date(m[4])+90*6e4){console.log('atlandı: erken sonuç '+k);continue}if(!m||v.length!==2||!v.every(int)||Date.now()<+new Date(m[4])+90*6e4||(!['fut','ame','hen','rug'].includes(spor[m[1]])&&v[0]===v[1]))SPO[m?.[1]||k.slice(0,2)]?console.log('atlandı: sonuç '+k):hata.push('sonuç '+k);else if(!V.R[k]){V.R[k]=v;isle(m,v)}else V.R[k]=v}
for(const[k,v]of Object.entries(Y.puan||{})){if(!V.T[k]||v.length!==5||!v.every(int))hata.push('puan '+k);else V.T[k]=[V.T[k][0],...v]}
for(const[k,v]of Object.entries(Y.cl||{})){if(!V.T[k]||v.length!==5||v[2]*3+v[3]!==v[1])hata.push('cl '+k);else V.CLS[k]=v}
for(const[k,v]of Object.entries(Y.ue||{})){if(!V.T[k]||v.length!==5||v[2]*3+v[3]!==v[1])hata.push('ue '+k);else V.UES[k]=v}
for(const[k,v]of Object.entries(Y.gol||{})){if(!V.T[k]||v.length!==3||!v.every(int))hata.push('gol '+k);else V.G[k]=v}
for(const[k,v]of Object.entries(Y.not||{}))v?V.NT[k]=v:delete V.NT[k];
function tahmin(m){const s=spor[m.lg];
  // Avrupa kupaları ve ulusal kupalar: takımın lig karnesi, liginin gücü ve varsa gruptaki puanı.
  // Katsayılar hazır ihtimali olan 10 Şampiyonlar Ligi maçına göre ayarlandı; az veri olduğu için kabadır.
  const kupa=V.KUP.includes(m.lg);if(kupa||GRUP[m.lg]){
    const GU={en:1,es:.95,it:.93,de:.95,fr:.85,pt:.78,nl:.76,be:.7,tr:.72,ch:.68,sc:.62,gr:.66,sa:.62},f=k=>{const G=V.G[k],l=lig(k),s=(G&&GU[l]||(kupa?.4:.65))**.6;let z=[s,1/s];if(G&&GU[l]){const x=Object.entries(V.G).filter(([q])=>lig(q)===l).map(q=>q[1]),A=x.reduce((q,y)=>q+y[1],0)/x.reduce((q,y)=>q+y[0],0);z=[(G[1]+6*A)/(G[0]+6)/A*s,(G[2]+6*A)/(G[0]+6)/A/s]}
      const q=GRUP[m.lg]?.[k];if(q){const r=((q[1]+6*1.37)/(q[2]+q[3]+q[4]+6)/1.37)**.3;z=[z[0]*r,z[1]/r]}return z},H=f(m.h),A=f(m.a),L=[1.52*H[0]*A[1],1.18*A[0]*H[1]].map(v=>+Math.min(4.5,Math.max(.25,v)).toFixed(2));return[dist(...L).p.map(v=>+(v*100).toFixed(1)),L]}
  if(s==='fut'){const l=m.lg,H=V.G[m.h],A=V.G[m.a];if(!H||!A)return null;const x=Object.entries(V.G).filter(([k])=>lig(k)===l).map(z=>z[1]),av=x.reduce((q,z)=>q+z[1],0)/x.reduce((q,z)=>q+z[0],0),st=(g,n)=>(g+6*av)/(n+6)/av,L=[av*1.13*st(H[1],H[0])*st(A[2],A[0]),av*.87*st(A[1],A[0])*st(H[2],H[0])].map(v=>+v.toFixed(2));return[dist(...L).p.map(v=>+(v*100).toFixed(1)),L]}
  if(s==='bas'&&V.G[m.h]&&V.G[m.a]){const f=k=>(V.G[k][1]-V.G[k][2])/(V.G[k][0]+5),v=+(100*Fi((f(m.h)-f(m.a)+(m.lg==='el'?3.5:2.2))/12.5)).toFixed(1);return[[v,0,+(100-v).toFixed(1)],0]}
  const[k,ev]={nb:[8,1.3],el:[5,1.6],gl:[8,1.2],bl:[5,1.2],nf:[4,1.2],nh:[18,1.17]}[m.lg]||[6,1.2],w=t=>{const[, , ,g,b,l]=V.T[t],y=m.lg==='nh'?l+b:l;return(g+k)/(g+y+2*k)},o=w(m.h)/(1-w(m.h))*(1-w(m.a))/w(m.a)*ev,v=+(100*o/(1+o)).toFixed(1);return[[v,0,+(100-v).toFixed(1)],0]}
// ek liglerde kaynaktan çıkan (ertelenen ya da takımı değişen) gelecek maçlar silinir
const onceM=new Map(V.M.map(m=>[m[0],m]));
{const tam=new Set(Y.tam||[]);V.M=V.M.filter(m=>!tam.has(m[1])||V.R[m[0]]||NB.s?.[m[0]]||+new Date(m[4])<Date.now()+36e5||(Y.mac||[]).some(x=>x.lg===m[1]&&x.h===m[2]&&x.a===m[3]&&Math.abs(new Date(x.t)-new Date(m[4]))<3*864e5))}
if(Y.iptal?.length){const s=new Set(Y.iptal);V.M=V.M.filter(m=>!s.has(m[0]))}
// yayınlanmış bir tahminin maçı ertelenir ya da iptal edilirse kaydı kaybolmaz: V.IP'ye geçer, karnede "Oynanmadı" yazar, tuttu ya da tutmadı sayılmaz
{const oku_=f=>{try{return JSON.parse(readFileSync(f,'utf8'))}catch(e){return null}},yay=new Set([...Object.values(oku_('kupon.json')?.G||{}).flat(),...(oku_('gonderilen.json')||[])].flatMap(x=>(x.l||[]).map(o=>o.id))),simdi=new Set(V.M.map(m=>m[0]));V.IP??={};for(const[id,m]of onceM)if(!simdi.has(id)&&yay.has(id)&&!V.R[id])V.IP[id]=m;for(const id in V.IP)if(simdi.has(id)||V.R[id]||!yay.has(id)&&Date.now()-new Date(V.IP[id][4])>60*864e5)delete V.IP[id]}
// aynı iki takım art arda iki gün oynayabilir: kayıtlı maç, kaynaktaki en yakın saatli maçla eşlenir
const SA_={};for(const m of Y.mac||[])(SA_[m.lg+m.h+m.a]??=[]).push(+new Date(m.t));const enY=(x,t)=>SA_[x[1]+x[2]+x[3]].every(q=>Math.abs(new Date(x[4])-q)>=Math.abs(new Date(x[4])-t));
let ek=0,gun=0;
for(const m of Y.mac||[]){const t=+new Date(m.t),iki=spor[m.lg]!=='fut';
  if(!spor[m.lg]||!V.T[m.h]||!V.T[m.a]||m.h===m.a||!t||!/Z$/.test(m.t)||(GRUP[m.lg]&&(!GRUP[m.lg][m.h]||!GRUP[m.lg][m.a]))||(m.p&&(m.p.length!==3||Math.abs(m.p.reduce((a,b)=>a+b)-100)>1||(iki&&m.p[1]!==0)))){hata.push('maç '+JSON.stringify(m));continue}
  const q=m.p?[m.p,0]:tahmin(m);if(!q){hata.push('ihtimal yok '+m.h+' '+m.a);continue}
  const z=[m.lg,m.h,m.a,m.t,...q,...(!m.p&&iki?[1]:[])],e=V.M.find(x=>x[1]===m.lg&&x[2]===m.h&&x[3]===m.a&&enY(x,t)&&(!SPO[m.lg]||m.lg==='xu'||Math.abs(new Date(x[4])-t)<8*36e5)&&(d=>d<3*864e5&&!(d>20*36e5&&+new Date(x[4])<Date.now()))(Math.abs(new Date(x[4])-t)));
  // başlamış maçın ihtimali değiştirilmez
  if(e){if(+new Date(e[4])>Date.now()&&!V.R[e[0]]){V.M[V.M.indexOf(e)]=[e[0],...z];gun++}continue}
  let id=(m.lg==='en'?'':m.lg+'-')+m.h.replace(/^[a-z]{2}/,'')+m.a.replace(/^[a-z]{2}/,'');if(by()[id])id+='-'+m.t.slice(5,10).replace('-','');V.M.push([id,...z]);ek++}
// kaynağın eski saati nöbetçinin düzelttiği saatin üzerine yazılmaz
for(const m of V.M)if(NB.s?.[m[0]]&&!V.R[m[0]])m[4]=NB.s[m[0]];
// maça özel yayıncı (voleybol)
V.TV??={};for(const m of Y.mac||[])if(m.tv){const x=V.M.find(x=>x[1]===m.lg&&x[2]===m.h&&x[3]===m.a&&Math.abs(new Date(x[4])-new Date(m.t))<3*864e5);if(x)V.TV[x[0]]=m.tv}
// canlı skor numarası (dunya.mjs)
V.SS??={};for(const[l,h,a,t,n]of Y.ss||[]){const x=V.M.find(x=>x[1]===l&&x[2]===h&&x[3]===a&&Math.abs(new Date(x[4])-new Date(t))<2*864e5);if(x&&/^[a-z0-9]{8,24}$/.test(n))V.SS[x[0]]=n}
if(hata.length){console.error('Dosya değişmedi. Düzelt:\n'+hata.join('\n'));process.exit(1)}
// 45 günden eski maçlar sonuçlarıyla birlikte kalkar
V.M=V.M.filter(m=>+new Date(m[4])>Date.now()-(SPO[m[1]]?3:DK.has(m[1])?8:45)*864e5).sort((a,b)=>new Date(a[4])-new Date(b[4]));for(const k in V.R)if(!by()[k])delete V.R[k];for(const d of[V.TV,V.SS])for(const k in d)if(!by()[k])delete d[k];
// maçı kalmayan kupa takımı listeden çıkar
{const v=new Set(V.M.flatMap(m=>[m[2],m[3]]));for(const k in V.T)if((V.KUP.includes(lig(k))||DK.has(lig(k))||SPO[lig(k)])&&!v.has(k)){delete V.T[k];delete V.KIT[k];delete V.G[k]}}
// verisi az olan maçlar ayrı durur (V.AZ): tahmin almazlar. Kararı ihtimal.mjs yeniler
V.AZ=V.M.filter(m=>AZ0.has(m[0]));V.M=V.M.filter(m=>!AZ0.has(m[0]));
V.at=new Date().toISOString().slice(0,16)+'Z';const J=JSON.stringify,sat=v=>Object.keys(v).length?'{\n'+Object.entries(v).map(([k,x])=>J(k)+':'+J(x)).join(',\n')+'\n}':'{}';
writeFileSync('veri.js','window.VERI={\n'+Object.entries(V).map(([k,v])=>J(k)+':'+(['T','G','R','CLS','UES'].includes(k)?sat(v):k==='M'||k==='AZ'?'[\n'+v.map(x=>J(x)).join(',\n')+'\n]':J(v))).join(',\n')+'\n};\n');
const veriHash=createHash('sha256').update(readFileSync('veri.js')).digest('hex').slice(0,12);
let ana=readFileSync('index.html','utf8');
const veriSrc=ana.indexOf('src="veri.js');
if(veriSrc>=0){const veriSrcEnd=ana.indexOf('"',veriSrc+5);ana=ana.slice(0,veriSrc)+'src="veri.js?v='+veriHash+'"'+ana.slice(veriSrcEnd+1)}
const onizle='<link rel="preload" href="/veri.js?v='+veriHash+'" as="script">';
const onizleBas=ana.indexOf('<link rel="preload" href="/veri.js');
if(onizleBas>=0){const onizleSon=ana.indexOf('>',onizleBas);ana=ana.slice(0,onizleBas)+onizle+ana.slice(onizleSon+1)}
else ana=ana.replace('</head>',onizle+'</head>');
writeFileSync('index.html',ana);

console.log(`${ek} yeni maç, ${gun} güncellenen maç, ${Object.keys(Y.sonuc||{}).length} sonuç. Toplam ${V.M.length} maç.`);
