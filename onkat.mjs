// onkat.json: "2 oran, 10 gün" puan oyunu (kullanıcı kararı, 26 Aralık 2026). 1000 puanla başlar, günde tek liste, denk oranı en az 2. Tutarsa puan denk oranla (1/ihtimal) çarpılır, 10 kez üst üste tutarsa 1 milyonu geçer. Tutmazsa ertesi gün 1000'den yeni deneme.
// ŞARTLAR (kullanıcı kararı, 26 Aralık 2026 gece): 1000 → 1M ile aynı eleme, daha katısı. Yalnız bilinen ligler; her maçın ihtimali %75-%85; iki takımın son maçları tahmini ortalama en az %75 desteklemeli ve dört ölçünün hiçbiri %60'ın altında olmamalı; iki takım da en az 3 gün dinlenmiş olmalı; haber araştırması "uygun" olmalı; ihtimal sonradan 4 puandan çok düşerse vazgeçilir. 2 ya da 3 maç, uygun liste yoksa o gün boş.
// Bir yıllık denemede bu tür katılaştırma listelerin tutma oranını belirgin değiştirmedi (eleme yokken %49, elemeyle %50-52); liste çıkan gün sayısı azaldı
// Para yok, yalnızca puan. Yayınlanan adım değişmez, sonuçlar silinmez. On adımın hepsinin tutma ihtimali binde bir kadardır; sayfada yazar. node onkat.mjs | --aday (araştırılacak maçları yazar)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {oku,tuttu,maclar,ihtimal} from './hesap.mjs';import {riskKur} from './risk.mjs';import {BILINEN,BUYUK,oranSec} from './secim.mjs';
const F='onkat.json',V=oku(),J=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},NOT=J('zincir-not.json'),risk=riskKur(V,J('takim.json').S||{},J('ara.json')),D=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{T:[]},once=JSON.stringify(D),now=Date.now(),SAAT=36e5,N=10,yeni=()=>D.T.push({b:now,p:1000,l:[]});
// 29 Aralık 2026 kullanıcı kuralı: 1,5 gol üstü verilmez; 1000 → 1M'de bekleyen maç bu listeye girmez
const ZN=new Set((J('zincir.json').T?.at(-1)?.l||[]).filter(x=>!x.s).map(x=>x.id));
const gun=t=>new Date(t-3*SAAT).toISOString().slice(0,10),M=maclar(V),MI=Object.fromEntries(M.map(m=>[m.id,m])),not_=(id,k)=>{const n=NOT[id];return n&&n.k===k&&now-n.at<36*SAAT?n:null},
  ham=g=>M.filter(m=>BILINEN.has(m.lg)&&!ZN.has(m.id)&&!V.R[m.id]&&gun(m.t)===g&&m.t>now+30*6e4&&(m.s!=='fut'||V.PZ?.[m.id])).flatMap(m=>(m.s==='fut'?['0','2','d0','d2','a3','ust','kg']:['0','2']).map(k=>({id:m.id,t:'w',m,k,p:ihtimal(m,k)}))).filter(o=>o.p>=.75&&o.p<=.85).map(o=>({...o,rs:risk(o.m,o.k,o.p)})).map(o=>({...o,q:o.p*(BUYUK.has(o.m.lg)?1.02:1)})),
  kati=o=>o.rs.ort>=.75&&o.rs.f.every(x=>x[0]/x[1]>=.6)&&o.rs.din.every(d=>d==null||d>=3),aday=(g,H={})=>{const A=ham(g),B=A.filter(kati),n=l=>new Set(l.map(o=>o.id)).size;Object.assign(H,{g,t:M.filter(m=>gun(m.t)===g).length,b:M.filter(m=>gun(m.t)===g&&BILINEN.has(m.lg)).length,i:n(A),f:n(B),o:n(B.filter(o=>not_(o.id,o.k)?.o==='uygun'))});return B},
  kurL=A=>oranSec({en:2,cok:2.7,K:['ww','www']},A);
if(process.argv.includes('--aday')){for(const g of[gun(now),gun(now+24*SAAT)]){if(D.T.some(t=>t.l.some(x=>x.g===g&&x.s!=='i'))){console.log(g,'YAYINLANDI');continue}const A=aday(g).filter(o=>NOT[o.id]?.k!==o.k||not_(o.id,o.k)?.o!=='riskli'),uy=kurL(A.filter(o=>not_(o.id,o.k)?.o==='uygun'));const ek=uy?[]:kurL(A.map(o=>({...o,q:o.q*(not_(o.id,o.k)?1.1:1)})))||[];console.log(g,uy?'HAZIR: uygun maçlar yetiyor':ek.length?'EKSİK: aşağıdakiler araştırılırsa liste çıkar':'YOK: şartları geçen maç yetmiyor, gün boş');for(const o of ek)console.log(JSON.stringify({id:o.id,k:o.k,p:+o.p.toFixed(3),mac:V.T[o.m.h][0]+' - '+V.T[o.m.a][0],lig:V.LG[o.m.lg],saat:new Date(o.m.t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),not:not_(o.id,o.k)?.o||''}))}process.exit()}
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
b=T.l.at(-1);if(b&&!b.s&&Math.min(...b.l.map(o=>o.t))>now+10*6e4)for(const o of b.l){const n=NOT[o.id],m=MI[o.id],v=o.k==='o1'?'Kural değişti: 1,5 gol üstü artık verilmiyor.':n?.k===o.k&&n.o==='riskli'&&n.at>b.at?n.n:m&&ihtimal(m,o.k)<o.p-.04?`${o.h} - ${o.a}: ihtimal sonradan %${Math.round(ihtimal(m,o.k)*100)} oldu.`:m&&Math.abs(m.t-o.t)>3*SAAT?`${o.h} - ${o.a}: maçın saati değişti.`:'';if(v){b.s='i';b.v=v;break}}
if(!b||b.s){const son=D.T.flatMap(t=>t.l).filter(x=>x.s!=='i').at(-1)?.g||'';
  const H_={};for(const g of[gun(now),gun(now+24*SAAT)]){if(g<=son)continue;const l=kurL(aday(g).filter(o=>not_(o.id,o.k)?.o==='uygun'));if(!l)continue;aday(g,H_);l.sort((x,y)=>x.m.t-y.m.t);
    T.l.push({g,at:now,x:T.p,p:+l.reduce((a,o)=>a*+o.p.toFixed(3),1).toFixed(4),l:l.map(({m,k,p,rs})=>({id:m.id,k,p:+p.toFixed(3),t:m.t,h:V.T[m.h][0],a:V.T[m.a][0],lg:V.LG[m.lg],n:NOT[m.id].n,rs:{f:rs.f,ort:rs.ort,din:rs.din}}))});break}
  if(T.l.at(-1)?.s!==undefined||!T.l.length){for(const g of[gun(now),gun(now+24*SAAT)])if(g>son&&!H_.g){aday(g,H_);if(!H_.i)delete H_.g}}if(H_.g)D.H=H_}
D.T=D.T.slice(-120);if(JSON.stringify(D)!==once)writeFileSync(F,JSON.stringify(D)+'\n');console.log(`2 oran 10 gün: ${D.T.length}. deneme, ${T.p} puan, ${T.l.length} adım`);
