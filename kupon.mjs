// kupon.json: her günün kuponları. Bir gün başlayınca (Türkiye saatiyle 06.00) o günün kuponları donar, sonra değişmez; böylece sonuçları dürüstçe sayılır.
// Gün, sabah 06.00'dan ertesi sabah 06.00'ya kadardır; gece oynanan Amerika maçları aynı güne girer. node kupon.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal} from './hesap.mjs';
import {KABA,DK,SPO} from './ligler.mjs';
import {kupYaz,iyYol} from './iy.mjs';
import {riskKur} from './risk.mjs';
import {sec,SINIR,BUYUK,BILINEN,ALT_,ALT_P,ALT_F,GOL,golSec,KOMBIN,komSec} from './secim.mjs';
const V=oku(),F='kupon.json',E=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{G:{}},now=Date.now(),GUN=864e5,gun=t=>new Date(+t-3*36e5).toISOString().slice(0,10),bu=gun(now),M=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&m.t>now+10*6e4);
// KURAL (kullanıcı, 25 Aralık 2026): 2 maçlık kupon en az 1,50; 3 ve daha çok maçlık en az 2,00 denk oran. Bilinen ligler ve geçmişi güvenilir çıkan alt ligler (secim.mjs); haber araştırmasında riskli çıkan maç alınmaz.
// Bir yıllık deneme (246 gün): 2 maçlıklar %67, 3 maçlıklar %50 tuttu; yazılan ihtimalle aynı. NBA ve EuroLeague oynanan her gün o ligin kuponu olur
const js=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},NOT=js('zincir-not.json'),risk=riskKur(V,js('takim.json').S||{},js('ara.json')),taze=m=>{const n=NOT[m.id];return n&&now-n.at<48*36e5?n:null};
function kur(L){L=L.filter(m=>(BILINEN.has(m.lg)||ALT_.has(m.lg)&&(m.s!=='fut'||V.PZ?.[m.id]))&&taze(m)?.o!=='riskli');const kul={},O=[],fut=m=>m.s==='fut',w2=['0','2'],hep=m=>fut(m)?['0','2','d0','d2','o1','a3']:w2,
    // sıralama ölçüsü: ihtimal, büyük lig, son maçların tahmini desteklemesi, haber araştırması
    ada=(f,ks)=>L.filter(m=>f(m)&&(kul[m.id]||0)<2).flatMap(m=>ks(m).map(k=>{const p=ihtimal(m,k),r=p>=.6?risk(m,k,p).ort:0,n=taze(m);if(ALT_.has(m.lg)&&(p<ALT_P||r<ALT_F))return null;return{id:m.id,s:m.s,m,k,p,q:p+(BUYUK.has(m.lg)?.05:BILINEN.has(m.lg)?.03:0)+(r?.25*(r-.72):-.02)+(n?.k===k&&n.o==='uygun'?.05:0)-(kul[m.id]?.08:0)}}).filter(Boolean)),
    yaz=(c,l)=>{if(!l)return;const i=l.map(o=>o.id+o.k).sort().join();if(O.some(x=>x.i===i))return;for(const o of l)kul[o.id]=(kul[o.id]||0)+1;l=[...l].sort((a,b)=>a.m.t-b.m.t);const z=new Set(l.map(o=>o.s));O.push({i,c,s:z.size>1?'mix':[...z][0],l:l.map(o=>({id:o.id,k:o.k,p:+o.p.toFixed(3)}))});return true},
    // NBA / EuroLeague: iki güçlü taraf 1,50'yi tutturmuyorsa toplam sayı da katılır, yine en az iki maç olur. O gün tek maç varsa tek maç
    say_=l=>l.flatMap(m=>m.n?[-9,-6,-3,3,6,9].map(d=>{const x=Math.floor(m.n.t)+d+.5,k=(d<0?'U':'A')+x;return{id:m.id,s:m.s,m,k,p:ihtimal(m,k)}}):[]).map(o=>({...o,q:o.p-.04})),
    lig2=(c,g)=>{const l=L.filter(m=>m.lg===g);if(!l.length)return;const A=[...l.flatMap(m=>w2.map(k=>{const p=ihtimal(m,k);return{id:m.id,s:m.s,m,k,p,q:p}})),...say_(l)].filter(o=>o.p>=.55);if(l.length<2){yaz(c,A.filter(o=>o.p<=SINIR(2)).sort((a,b)=>b.q-a.q).slice(0,1));return}
      let b=null;for(const x of A)for(const y of A){if(x.id>=y.id)continue;const p=x.p*y.p,q=x.q*y.q;if(p<=SINIR(2)&&(!b||q>b.q))b={q,l:[x,y]}}yaz(c,b?.l)};
  for(const[c,g]of[['nba','nb'],['elk','el']])yaz(c,sec(ada(m=>m.lg===g,()=>w2),2)||sec(ada(m=>m.lg===g,()=>w2),2,0,.68))||lig2(c,g);
  // gecenin tek maçı: çok maçlı kuponun yanında durur; denk oranı en az 1,50 olan en güçlü taraf
  for(const[c,g]of[['nbt','nb'],['ekt','el']])if(L.filter(m=>m.lg===g).length>1)yaz(c,L.filter(m=>m.lg===g).flatMap(m=>w2.map(k=>({id:m.id,s:m.s,m,k,p:ihtimal(m,k)}))).filter(o=>o.p<=SINIR(1)).sort((a,b)=>b.p-a.p).slice(0,1));
  // NBA GECESİ (kullanıcı kararı): 5 ve daha çok maç varsa en az 3 çok maçlı kupon; 3-4 maçta iki, daha azında en az bir. Kuponlar mümkünse başka maçlardan
  {const l=L.filter(m=>m.lg==='nb'),k2={};for(const x of O)if(x.c==='nba')for(const o of x.l)k2[o.id]=1;
    const kaz=l.flatMap(m=>w2.map(k=>{const p=ihtimal(m,k);return{id:m.id,s:m.s,m,k,p,q:p}})),top=say_(l).map(o=>({...o,q:o.p})),
    bul=(c,A,n,lo,hi)=>{A=A.filter(o=>o.p>=.52).map(o=>({...o,q:o.q*(k2[o.id]?.9:1)})).sort((a,b)=>b.q-a.q).slice(0,26);let b=null;const re=(i,s,p,q)=>{if(p<lo)return;if(s.length===n){if(p<=hi&&(!b||q>b.q))b={q,l:[...s]};return}for(let j=i;j<A.length;j++){if(s.some(x=>x.id===A[j].id))continue;s.push(A[j]);re(j+1,s,p*A[j].p,q*A[j].q);s.pop()}};re(0,[],1,1);if(b&&yaz(c,b.l))for(const o of b.l)k2[o.id]=1};
    if(l.length>2)bul('nb3',[...kaz,...top.map(o=>({...o,q:o.q*.95}))],3,.3,SINIR(3));
    if(l.length>4){bul('nbu',top,2,.35,SINIR(2));bul('nb4',[...kaz,...top.map(o=>({...o,q:o.q*.95}))],4,1/9,1/4)}}
  yaz('gun',sec(ada(()=>1,hep),2));yaz('uc',sec(ada(()=>1,hep),3));
  yaz('kr2',sec(ada(()=>1,hep),3,1)||sec(ada(()=>1,hep),2,1));
  yaz('fvr',sec(ada(fut,()=>w2),3)||sec(ada(fut,()=>w2),2));yaz('cs',sec(ada(fut,()=>['d0','d2']),3));
  for(const c of['hok','ame','vol'])yaz(c,sec(ada(m=>m.s===c,()=>w2),2));
  // gol kuponları: 2,5 / 3,5 üst-alt, karşılıklı gol ve ilk yarı 1,5 üst-alt karışık. İlk yarı tahmini yalnız ilk yarı skoru bulunabilen liglerde. Aynı maç dördünde en çok bir kez öne çıkar
  {const g={},F=L.filter(m=>fut(m)&&V.PZ?.[m.id]);for(const c in GOL){const l=golSec(GOL[c],k=>F.filter(m=>k[0]!=='i'||iyYol(V,m.lg)).map(m=>{const p=ihtimal(m,k);return{id:m.id,s:'fut',m,k,p,q:p*(BUYUK.has(m.lg)?1.05:BILINEN.has(m.lg)?1.02:1)*(g[m.id]?.85:1)}}));if(yaz(c,l))for(const o of l)g[o.id]=1}}
  // kombinler: üst/alt, karşılıklı gol, ilk yarı, maç sonucu ve toplam sayı; farklı sporlar bir arada
  {const g={},T_={0:'w',2:'w',d0:'w',d2:'w',ust:'u',a2:'a',a3:'a',kg:'k',i1:'i',i0:'j'},tm=m=>(BUYUK.has(m.lg)?1.05:BILINEN.has(m.lg)?1.02:1),
    A=()=>[...L.flatMap(m=>(fut(m)?V.PZ?.[m.id]?Object.keys(T_).filter(k=>k[0]!=='i'||iyYol(V,m.lg)):[]:w2).map(k=>{const p=ihtimal(m,k);return{id:m.id,s:m.s,t:T_[k],m,k,p,q:p*tm(m)}})),...say_(L).map(o=>({...o,t:'s',q:o.p*tm(o.m)*.97}))].map(o=>({...o,q:o.q*(g[o.id]?.8:1)}));
   for(const c in KOMBIN){const l=komSec(KOMBIN[c],A())||komSec(KOMBIN[c],A(),0);if(l&&yaz(c,l))for(const o of l)g[o.id]=1}}
  const SR=['gun','uc','kr2','nba','nb3','nbu','nb4','nbt','elk','ekt','ko1','ko2','ko3'],SO=['gk2','iy5','iya','ak3','gk3','iyk'];const si=c=>SR.includes(c)?SR.indexOf(c):SO.includes(c)?20+SO.indexOf(c):10;return O.sort((a,b)=>si(a.c)-si(b.c)).map(({i,...x})=>x)}
const anh=l=>l.map(o=>o.id+o.k).sort().join(),PAY=new Set(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')).map(x=>anh(x.l||[])):[]);
const gunler=[...new Set(M.map(m=>gun(m.t)))].sort().filter(g=>+new Date(g)<+new Date(bu)+8*GUN);let n=0;
for(const g of gunler){if(E.G[g]?.length&&g<=bu)continue;// kanalda paylaşılmış kupon, gün başlamadan da değişmez
  const pay=(E.G[g]||[]).filter(x=>PAY.has(anh(x.l))),k=[...pay,...kur(M.filter(m=>gun(m.t)===g)).filter(x=>!pay.some(q=>q.c===x.c))];if(k.length){for(const x of k)if(!pay.includes(x)&&x.l.length>1&&x.l.reduce((a,o)=>a*o.p,1)>SINIR(x.l.length)+.002)throw Error('kupon oranı düşük: '+g+' '+x.c);E.G[g]=k;n+=k.length}else delete E.G[g]}
// maçı listeden çıkan ya da 42 günden eski kupon silinir
const ID=new Set(V.M.map(m=>m[0]));for(const g in E.G){if(+new Date(g)<now-42*GUN){delete E.G[g];continue}if(g>bu){E.G[g]=E.G[g].filter(x=>x.l.every(o=>ID.has(o.id)));if(!E.G[g].length)delete E.G[g]}}
kupYaz(E);console.log(`Kupon: ${Object.keys(E.G).length} gün, ${n} kupon yazıldı`);
