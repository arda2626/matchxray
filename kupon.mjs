// kupon.json: her günün kuponları. Bir gün başlayınca (Türkiye saatiyle 06.00) o günün kuponları donar, sonra değişmez; böylece sonuçları dürüstçe sayılır.
// Gün, sabah 06.00'dan ertesi sabah 06.00'ya kadardır; gece oynanan Amerika maçları aynı güne girer. node kupon.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal} from './hesap.mjs';
import {EK,VOL,KABA,DK,SPO} from './ligler.mjs';
import {iyYol,kupYaz} from './iy.mjs';
const V=oku(),F='kupon.json',E=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{G:{}},now=Date.now(),GUN=864e5,gun=t=>new Date(+t-3*36e5).toISOString().slice(0,10),bu=gun(now),M=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&m.t>now+10*6e4);
// ligin tanınırlığı ve piyasa bilgisi seçimde az da olsa önde tutar
const LS=Object.keys(V.LG),on=m=>(V.PZ?.[m.id]?.03:0)+(EK[m.lg]?0:.03)+(['tr','en','es','it','de','fr','cl','ue','nb','el','va','vb'].includes(m.lg)?.03:0);
// ilk yarı skoru sonradan öğrenilebilen ligler (iy.mjs)
const IYL=m=>!!iyYol(V,m.lg)||!!V.SS?.[m.id];
function kur(L){
  const kul={},O=[],sec=(ks,lo,hi,n,f=()=>1,ters)=>{const l=L.filter(m=>f(m)&&(kul[m.id]||0)<3).map(m=>(typeof ks==='function'?ks(m):ks).map(k=>({m,k,p:ihtimal(m,k)})).filter(o=>o.p>=lo&&o.p<=hi).sort((a,b)=>b.p-a.p)[0]).filter(Boolean).sort((a,b)=>(b.p+on(b.m)-(kul[b.m.id]||0)*.12)-(a.p+on(a.m)-(kul[a.m.id]||0)*.12)),x=[],lig={};
      for(const o of l){if(x.length===n)break;if((lig[o.m.lg]||0)>=2&&l.length>n+2)continue;lig[o.m.lg]=(lig[o.m.lg]||0)+1;x.push(o)}return x.sort((a,b)=>a.m.t-b.m.t)},
    al=(c,l,min=2)=>{if(l.length<min)return;const i=l.map(o=>o.m.id+o.k).join();if(O.some(x=>x.i===i))return;for(const o of l)kul[o.m.id]=(kul[o.m.id]||0)+1;const s=new Set(l.map(o=>o.m.s));O.push({i,c,s:s.size>1?'mix':[...s][0],l:l.map(o=>({id:o.m.id,k:o.k,p:+o.p.toFixed(3)}))})},
    fut=m=>m.s==='fut',w2=['0','2'];
  al('gun',sec(m=>fut(m)?['0','2','ust','kg']:w2,.55,.85,2));
  // Maç sayıları bir yıllık sınamayla seçildi (23.644 maç, yalnızca o gün bilinenlerle): üç maçlı günün kuponu %44, iki maçlısı %62 tuttu;
  // en yüksek ihtimalli ikili %73 tuttu
  al('yuk',sec(m=>fut(m)?['0','2','d0','d2','o1','a3']:w2,.72,.86,2));
  // NBA ve EuroLeague oynanan her gün o ligin kuponu mutlaka olur: gecenin en güçlü iki tarafı. En az iki maç gerekir
  for(const[c,l]of[['nba','nb'],['elk','el']])al(c,L.filter(m=>m.lg===l).map(m=>w2.map(k=>({m,k,p:ihtimal(m,k)})).sort((a,b)=>b.p-a.p)[0]).sort((a,b)=>b.p-a.p).slice(0,2).sort((a,b)=>a.m.t-b.m.t));
  al('fvr',sec(w2,.6,.93,3,fut));
  al('kaz',sec(w2,.44,.64,2,fut));
  al('ust',sec(['ust'],.52,.9,2,fut));
  al('u35',sec(['o3'],.3,.9,2,fut));
  al('iyu',sec(['i1'],.3,.9,2,m=>fut(m)&&IYL(m)));
  al('kgv',sec(['kg'],.52,.9,2,fut));
  al('alt',sec(['a2'],.53,.9,2,fut));
  al('srp',sec(w2,.24,.36,3));
  al('csr',sec(w2,.12,.24,3));
  al('bas',sec(w2,.6,.95,2,m=>m.s==='bas'));
  al('say',sec(m=>m.n?['U'+m.n.c,'A'+m.n.c]:[],.56,1,2,m=>m.s==='bas'));
  al('vol',sec(w2,.6,.97,3,m=>m.s==='vol'));
  al('hok',sec(w2,.54,.95,2,m=>m.s==='hok'));
  al('ame',sec(w2,.55,.95,2,m=>m.s==='ame'));
  return O.map(({i,...x})=>x)}
const anh=l=>l.map(o=>o.id+o.k).sort().join(),PAY=new Set(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')).map(x=>anh(x.l||[])):[]);
const gunler=[...new Set(M.map(m=>gun(m.t)))].sort().filter(g=>+new Date(g)<+new Date(bu)+8*GUN);let n=0;
for(const g of gunler){if(E.G[g]?.length&&g<=bu)continue;// kanalda paylaşılmış kupon, gün başlamadan da değişmez
  const pay=(E.G[g]||[]).filter(x=>PAY.has(anh(x.l))),k=[...pay,...kur(M.filter(m=>gun(m.t)===g)).filter(x=>!pay.some(q=>q.c===x.c))];if(k.length){E.G[g]=k;n+=k.length}else delete E.G[g]}
// maçı listeden çıkan ya da 42 günden eski kupon silinir
const ID=new Set(V.M.map(m=>m[0]));for(const g in E.G){if(+new Date(g)<now-42*GUN){delete E.G[g];continue}if(g>bu){E.G[g]=E.G[g].filter(x=>x.l.every(o=>ID.has(o.id)));if(!E.G[g].length)delete E.G[g]}}
kupYaz(E);console.log(`Kupon: ${Object.keys(E.G).length} gün, ${n} kupon yazıldı`);
