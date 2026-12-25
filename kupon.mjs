// kupon.json: her günün kuponları. Bir gün başlayınca (Türkiye saatiyle 06.00) o günün kuponları donar, sonra değişmez; böylece sonuçları dürüstçe sayılır.
// Gün, sabah 06.00'dan ertesi sabah 06.00'ya kadardır; gece oynanan Amerika maçları aynı güne girer. node kupon.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal} from './hesap.mjs';
import {KABA,DK,SPO} from './ligler.mjs';
import {kupYaz} from './iy.mjs';
const V=oku(),F='kupon.json',E=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{G:{}},now=Date.now(),GUN=864e5,gun=t=>new Date(+t-3*36e5).toISOString().slice(0,10),bu=gun(now),M=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&m.t>now+10*6e4);
// Kurallar bir yıllık sınamayla seçildi (23.646 maç, her maç yalnızca o gün bilinenlerle): toplam ihtimali %74'ün altında kalan kupon hiç yayınlanmaz.
// Günün ikilisi 301 günde %82, farklı sporlardan karışık ikili 153 günde %81 tuttu. "2 oran" ikilisi 348 günde %55 tuttu (üçlüsü %49, o yüzden ikili).
// Voleybolda güçlü taraf yazılandan daha sık kazandı (%80 yazınca %90): sıralamada öne alınır, yazılan yüzde değişmez
const ES=.74,TAVAN=.93;
// sabah 11'den önce başlayan maçlar kupona girmez: kuponu gören kişi yetişemiyor
function kur(L){L=L.filter(m=>(h=>h>=11||h<6)(new Date(m.t+108e5).getUTCHours()));const kul={},O=[],fut=m=>m.s==='fut',w2=['0','2'],hep=m=>fut(m)?['0','2','d0','d2','o1','a3']:w2,carp=l=>l.reduce((a,o)=>a*o.p,1),pu=o=>o.m.s==='vol'?1/(1+Math.exp(-(1.11*Math.log(o.p/(1-o.p))+.1))):o.p,
    yaz=(c,l)=>{const i=l.map(o=>o.m.id+o.k).sort().join();if(O.some(x=>x.i===i))return;for(const o of l)kul[o.m.id]=(kul[o.m.id]||0)+1;l=[...l].sort((a,b)=>a.m.t-b.m.t);const s=new Set(l.map(o=>o.m.s));O.push({i,c,s:s.size>1?'mix':[...s][0],l:l.map(o=>({id:o.m.id,k:o.k,p:+o.p.toFixed(3)}))});return true},
    sira=(ks,f)=>L.filter(m=>f(m)&&(kul[m.id]||0)<2).map(m=>ks(m).map(k=>({m,k,p:ihtimal(m,k)})).filter(o=>o.p<=TAVAN).sort((a,b)=>b.p-a.p)[0]).filter(Boolean).sort((a,b)=>pu(b)-pu(a)),
    al=(c,ks,n,min=n,f=()=>1)=>{const l=sira(ks,f);for(let x=n;x>=min;x--)if(l.length>=x&&carp(l.slice(0,x))>=ES)return yaz(c,l.slice(0,x))};
  // NBA ve EuroLeague oynanan her gün o ligin kuponu mutlaka olur: iki güçlü taraf eşiği geçerse ikisi, geçmezse yalnızca gecenin en güçlüsü
  for(const[c,g]of[['nba','nb'],['elk','el']]){const l=sira(()=>w2,m=>m.lg===g);if(l.length)yaz(c,l.length>1&&carp(l.slice(0,2))>=ES?l.slice(0,2):l.slice(0,1))}
  al('gun',hep,2);
  // karışık: her ayak başka spordan; üçü eşiği geçiyorsa üç, yoksa iki
  {const s=new Set,l=sira(hep,m=>!kul[m.id]).filter(o=>!s.has(o.m.s)&&s.add(o.m.s));for(const n of[3,2])if(l.length>=n&&carp(l.slice(0,n))>=ES){yaz('kr2',l.slice(0,n));break}}
  al('fvr',()=>w2,2,2,fut);al('cs',()=>['d0','d2'],3,2,fut);al('a35',()=>['a3'],2,2,fut);
  al('bas',()=>w2,2,2,m=>m.s==='bas');al('vol',()=>w2,3,2,m=>m.s==='vol');al('hok',()=>w2,2,2,m=>m.s==='hok');al('ame',()=>w2,2,2,m=>m.s==='ame');
  // 2 oran: karşılığı en az 2,00 olan ikililerin en güçlüsü; ikili çıkmazsa üçlü
  for(const n of[2,3]){const h=.5**(1/n),A=L.flatMap(m=>[...hep(m),...(fut(m)?['ust']:[])].map(k=>({m,k,p:ihtimal(m,k)}))).filter(o=>o.p>h-.1&&o.p<h+.1).sort((a,b)=>(pu(b)-b.p)-(pu(a)-a.p)||Math.abs(a.p-h)-Math.abs(b.p-h)).slice(0,n===2?160:60);let b=null;
    const re=(i,l,p)=>{if(l.length===n){if(p>.5||p<.47)return;const e=l.reduce((a,o)=>a*pu(o),1);if(!b||e>b.e+.001)b={e,l:[...l]};return}for(let j=i;j<A.length;j++){if(l.some(q=>q.m.id===A[j].m.id))continue;l.push(A[j]);re(j+1,l,p*A[j].p);l.pop()}};re(0,[],1);if(b){yaz('iki',b.l);break}}
  const SR=['gun','kr2','iki','nba','elk'];return O.sort((a,b)=>(SR.indexOf(a.c)+9)%9-(SR.indexOf(b.c)+9)%9).map(({i,...x})=>x)}
const anh=l=>l.map(o=>o.id+o.k).sort().join(),PAY=new Set(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')).map(x=>anh(x.l||[])):[]);
const gunler=[...new Set(M.map(m=>gun(m.t)))].sort().filter(g=>+new Date(g)<+new Date(bu)+8*GUN);let n=0;
for(const g of gunler){if(E.G[g]?.length&&g<=bu)continue;// kanalda paylaşılmış kupon, gün başlamadan da değişmez
  const pay=(E.G[g]||[]).filter(x=>PAY.has(anh(x.l))),k=[...pay,...kur(M.filter(m=>gun(m.t)===g)).filter(x=>!pay.some(q=>q.c===x.c))];if(k.length){E.G[g]=k;n+=k.length}else delete E.G[g]}
// maçı listeden çıkan ya da 42 günden eski kupon silinir
const ID=new Set(V.M.map(m=>m[0]));for(const g in E.G){if(+new Date(g)<now-42*GUN){delete E.G[g];continue}if(g>bu){E.G[g]=E.G[g].filter(x=>x.l.every(o=>ID.has(o.id)));if(!E.G[g].length)delete E.G[g]}}
kupYaz(E);console.log(`Kupon: ${Object.keys(E.G).length} gün, ${n} kupon yazıldı`);
