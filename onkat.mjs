// onkat.json: "2 oran, 10 gün" puan oyunu (kullanıcı kararı, 26 Aralık 2026). 1000 puanla başlar, günde tek liste, denk oranı en az 2. Tutarsa puan denk oranla (1/ihtimal) çarpılır, 10 kez üst üste tutarsa 1 milyonu geçer. Tutmazsa ertesi gün 1000'den yeni deneme.
// ŞARTLAR 1000 → 1M ile aynı: yalnız bilinen ligler, iki takımın son maçları tahmini en az %70 desteklemeli, haber araştırmasından geçmeli, maç öncesi son kontrol, uygun liste yoksa o gün boş. 2 ya da 3 maç.
// Para yok, yalnızca puan. Yayınlanan adım değişmez, sonuçlar silinmez. On adımın hepsinin tutma ihtimali binde bir kadardır; sayfada yazar. node onkat.mjs | --aday (araştırılacak maçları yazar)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {oku,tuttu,maclar,ihtimal} from './hesap.mjs';import {riskKur} from './risk.mjs';import {BILINEN,BUYUK,oranSec} from './secim.mjs';
const F='onkat.json',V=oku(),J=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},NOT=J('zincir-not.json'),risk=riskKur(V,J('takim.json').S||{},J('ara.json')),D=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{T:[]},once=JSON.stringify(D),now=Date.now(),SAAT=36e5,N=10,yeni=()=>D.T.push({b:now,p:1000,l:[]});
const gun=t=>new Date(t-3*SAAT).toISOString().slice(0,10),M=maclar(V),MI=Object.fromEntries(M.map(m=>[m.id,m])),not_=(id,k)=>{const n=NOT[id];return n&&n.k===k&&now-n.at<36*SAAT?n:null},
  aday=g=>M.filter(m=>BILINEN.has(m.lg)&&!V.R[m.id]&&gun(m.t)===g&&m.t>now+30*6e4&&(m.s!=='fut'||V.PZ?.[m.id])).flatMap(m=>(m.s==='fut'?['0','2','d0','d2','o1','a3']:['0','2']).map(k=>({id:m.id,t:'w',m,k,p:ihtimal(m,k)}))).filter(o=>o.p>=.66&&o.p<=.85&&risk(o.m,o.k,o.p).ort>=.7).map(o=>({...o,q:o.p*(BUYUK.has(o.m.lg)?1.02:1)})),
  kurL=A=>oranSec({en:2,cok:2.7,K:['ww','www']},A);
if(process.argv.includes('--aday')){for(const g of[gun(now),gun(now+24*SAAT)]){const A=aday(g).filter(o=>NOT[o.id]?.k!==o.k||not_(o.id,o.k)?.o!=='riskli'),uy=kurL(A.filter(o=>not_(o.id,o.k)?.o==='uygun'));console.log(g,uy?'HAZIR: uygun maçlar yetiyor':'EKSİK: aşağıdakiler araştırılırsa liste çıkar');if(!uy)for(const o of kurL(A.map(o=>({...o,q:o.q*(not_(o.id,o.k)?1.1:1)})))||[])console.log(JSON.stringify({id:o.id,k:o.k,p:+o.p.toFixed(3),mac:V.T[o.m.h][0]+' - '+V.T[o.m.a][0],lig:V.LG[o.m.lg],saat:new Date(o.m.t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),not:not_(o.id,o.k)?.o||''}))}process.exit()}
if(!D.T.length)yeni();let T=D.T.at(-1),b=T.l.at(-1);
if(b&&!b.s){
  // sonuç: günlük veri; yoksa Worker'ın biten maç kaydı (yalnız başlangıçtan 110 dakika sonra)
  let H=null;for(const o of b.l)if(!o.r){let r=V.R[o.id];if(!r&&now>o.t+110*6e4){H??=await fetch('https://matchxray-api.ardarn26.workers.dev/sonuc',{headers:{origin:'https://matchxray.app','user-agent':'matchxray.app'},signal:AbortSignal.timeout(20000)}).then(r=>r.json()).then(j=>j.l||{}).catch(()=>({}));const x=H[o.id];if(x?.[4]&&Number.isInteger(x[0])&&Number.isInteger(x[1]))r=[x[0],x[1]]}if(r)o.r=r}
  if(b.l.some(o=>o.r&&!tuttu(o.r,o.k))){b.s='y';T.s='y'}
  else if(b.l.every(o=>o.r)){b.s='t';T.p=Math.round(T.p/b.p);b.y=T.p;if(T.l.filter(x=>x.s==='t').length>=N)T.s='t'}
  // dört gün içinde sonucu gelmeyen (ertelenen) maç: adım sayılmaz, puan değişmez
  else if(now>Math.max(...b.l.map(o=>o.t))+4*24*SAAT)b.s='i';
  if(T.s)yeni();T=D.T.at(-1)}
// SON KONTROL: ilk maç başlamadan haber kötüleşir, ihtimal belirgin düşer ya da maç ertelenirse vazgeçilir, puan değişmez
b=T.l.at(-1);if(b&&!b.s&&Math.min(...b.l.map(o=>o.t))>now+10*6e4)for(const o of b.l){const n=NOT[o.id],m=MI[o.id],v=n?.k===o.k&&n.o==='riskli'&&n.at>b.at?n.n:m&&ihtimal(m,o.k)<o.p-.06?`${o.h} - ${o.a}: ihtimal sonradan %${Math.round(ihtimal(m,o.k)*100)} oldu.`:m&&Math.abs(m.t-o.t)>3*SAAT?`${o.h} - ${o.a}: maçın saati değişti.`:'';if(v){b.s='i';b.v=v;break}}
if(!b||b.s){const son=D.T.flatMap(t=>t.l).filter(x=>x.s!=='i').at(-1)?.g||'';
  for(const g of[gun(now),gun(now+24*SAAT)]){if(g<=son)continue;const l=kurL(aday(g).filter(o=>not_(o.id,o.k)?.o==='uygun'));if(!l)continue;l.sort((x,y)=>x.m.t-y.m.t);
    T.l.push({g,at:now,x:T.p,p:+l.reduce((a,o)=>a*+o.p.toFixed(3),1).toFixed(4),l:l.map(({m,k,p})=>({id:m.id,k,p:+p.toFixed(3),t:m.t,h:V.T[m.h][0],a:V.T[m.a][0],lg:V.LG[m.lg],n:NOT[m.id].n}))});break}}
D.T=D.T.slice(-120);if(JSON.stringify(D)!==once)writeFileSync(F,JSON.stringify(D)+'\n');console.log(`2 oran 10 gün: ${D.T.length}. deneme, ${T.p} puan, ${T.l.length} adım`);
