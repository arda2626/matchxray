// 1.000 → 1M ve 2 ORAN, 10 GÜN (kullanıcı kararı, 31 Aralık 2026): iki seriyi tamamen yapay zekâ yönetir. Seçim burada YAPILMAZ.
// Kaynak: "gizli" dalındaki günlük kilitli yönetici kararları (gun/YYYY-AA-GG-yonetim.json; araclar/gizli.mjs yonet, kuralları orada denetlenir: 1M'de gerçek oran en az 1,40; 2 oranda toplam 2,00-2,35).
// Burası yalnız kararı zincir.json ve onkat.json'a adım olarak yazar ve maç bitince sonucu işler. Puan gerçek piyasa oranıyla çarpılır. Yazılan adım değişmez, tutmayan silinmez.
// İstatistik motorunun eski serileri motor-seri.json arşivindedir, sitede gösterilmez.
// node aiseri.mjs [--hizli]: --hizli maç bitince sonucu beklemeden sorar, oynanan maç varsa BEKLE yazar (zincir.yml)
import{readFileSync,writeFileSync,existsSync}from'node:fs';import{execFileSync}from'node:child_process';import{pathToFileURL}from'node:url';import{oku}from'./hesap.mjs';import{iyYol}from'./iy.mjs';import{sonuc,ad as secAd,macSonu}from'./araclar/market.mjs';
const GUN=864e5,yz=v=>+v.toFixed(4),bos=()=>({v:'ai',son:'',T:[]});
// legler: kararın seçimleri. Oranı olmayan 2 oran bacağı yüzdeden hesaplanmıştır (y:1)
const bacak=(q,V)=>{const m=V.M.find(m=>m[0]===q.id),h=V.T[m?.[2]]?.[0],a=V.T[m?.[3]]?.[0];return{id:q.id,k:q.k,ad:h?secAd(q.k,h,a,q.s==='bas'):undefined,p:q.p,o:yz(q.oran||1/q.p),...(q.oran?{}:{y:1}),t:q.t,h:h||'?',a:a||'?',lg:[V.LG[m?.[1]||q.lg]].flat()[0]||'',sp:q.s}};
const legs=(al,x)=>al==='s1m'?[x]:x.l;
export function karar(al,y,V,puan){const L=y.R?.[al];if(!L?.length||L.some(q=>!macSonu(q.k)))return null;const at=Date.parse(y.at);if(!(at<Math.min(...L.map(q=>q.t))))return null;/* maçtan önce kilitlenmemiş karar alınmaz */const B=L.map(q=>bacak(q,V));if(B.some(b=>b.h==='?'))return null;
  if(al==='s1m')return{...B[0],g:y.g,k0:at,x:puan,n:y.not?.s1m||''};const o=yz(B.reduce((v,b)=>v*b.o,1)),p=yz(B.reduce((v,b)=>v*b.p,1));return{g:y.g,at,x:puan,p,o,n:y.not?.s2||'',l:B.sort((a,b)=>a.t-b.t)}}
// bir adımın sonucu: 't','y','i' (ertelendi, puan değişmez) ya da null (bekliyor)
export function islet(al,x,R,now){const L=legs(al,x);for(const b of L)if(!b.r&&R[b.id]&&now>b.t)b.r=R[b.id].slice(0,2);const S=L.map(b=>b.r?sonuc(b.k,{ms:b.r},b.sp==='bas'):null);if(S.some(s=>s===0||s===false))return'y';if(S.every(s=>s===1||s===true))return't';if(now>Math.max(...L.map(b=>b.t))+4*GUN){x.v='Maç ertelendi ya da sonucu gelmedi.';return'i'}return null}
export function seri(al,E,Y,V,now=Date.now(),R=V.R){const D=E?.v==='ai'?structuredClone(E):bos(),yeni=()=>D.T.push({b:now,p:1000,l:[]});if(!D.T.length)yeni();
  const isle=()=>{const T=D.T.at(-1),x=T.l.at(-1);if(!x||x.s)return true;const s=islet(al,x,R,now);if(!s)return false;x.s=s;if(s==='t'){T.p=Math.round(T.p*x.o);x.y=T.p;if(al==='s1m'?T.p>=1e6:T.l.filter(q=>q.s==='t').length>=10){T.s='t';yeni()}}else if(s==='y'){T.s='y';yeni()}return true};
  let acik=!isle();for(const y of [...Y].sort((a,b)=>a.g<b.g?-1:1)){if(y.g<=D.son)continue;if(acik)break;/* önceki adım sonuçlanmadan yenisi yazılmaz */const T=D.T.at(-1),x=karar(al,y,V,T.p);if(!x&&y.R?.[al]?.length)console.log(`::warning::${al} ${y.g} kararı alınamadı`);D.son=y.g;if(x){if(!T.l.length)T.b=x.k0||x.at;T.l.push(x);acik=!isle()}}
  D.T=D.T.slice(-120);return D}
const J=(f,d)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d,git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:5e7,stdio:['ignore','pipe','ignore']});
export const kararlar=()=>{git('fetch','-q','--depth','1','origin','+gizli:refs/remotes/origin/gizli');return git('ls-tree','--name-only','origin/gizli','gun/').split('\n').filter(f=>/\d-yonetim\.json$/.test(f)).map(f=>({g:f.slice(4,14),...JSON.parse(git('show','origin/gizli:'+f))}))};
// günlük veri üç saatte bir gelir: bekleyen maç bittiyse sonuç doğrudan sorulur. Yalnız normal sürede biten futbol maçı kabul edilir
async function hizli(B,V){const R={...V.R},w={};let H=null;new Function('window',readFileSync('saha.js','utf8'))(w);const al=async(u,h={})=>{const r=await fetch(u,{headers:{'user-agent':'matchxray.app',...h},signal:AbortSignal.timeout(2e4)});if(!r.ok)throw Error(r.status);return r.json()};
  for(const b of B){if(b.r||R[b.id]||Date.now()<b.t+95*6e4)continue;const m=V.M.find(m=>m[0]===b.id);if(!m)continue;try{const ev=w.SAHA?.M?.[b.id]?.e,y=iyYol(V,m[1]),yol=m[1]==='nb'?'basketball/nba':y&&'soccer/'+y;
      if(ev&&yol){const g=new Date(m[4]).toLocaleDateString('sv-SE',{timeZone:'America/New_York'}).replace(/-/g,''),c=(await al(`https://site.api.espn.com/apis/site/v2/sports/${yol}/scoreboard?dates=${g}`)).events?.find(e=>String(e.id)===String(ev))?.competitions?.[0],t=c?.status?.type;if(t?.completed&&(t.name==='STATUS_FULL_TIME'||t.name==='STATUS_FINAL')){const s=['home','away'].map(h=>parseInt(c.competitors.find(x=>x.homeAway===h)?.score));if(s.every(Number.isInteger))R[b.id]=s}}
      else{H??=(await al('https://matchxray-api.ardarn26.workers.dev/sonuc',{origin:'https://matchxray.app'})).l||{};const x=H[b.id];if(x?.[4]&&Number.isInteger(x[0])&&Number.isInteger(x[1]))R[b.id]=[x[0],x[1]]}}catch(e){console.log('hızlı sonuç alınamadı: '+b.id+' '+e.message)}}return R}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const V=oku(),HIZ=process.argv.includes('--hizli'),now=Date.now(),E={s1m:J('zincir.json',null),s2:J('onkat.json',null)},F={s1m:'zincir.json',s2:'onkat.json'};
  if(E.s1m&&E.s1m.v!=='ai'&&!existsSync('motor-seri.json'))writeFileSync('motor-seri.json',JSON.stringify({at:now,not:'İstatistik motorunun 31 Aralık 2026’da biten serileri. Sitede gösterilmez.',zincir:E.s1m,onkat:E.s2})+'\n');
  let Y=[];try{Y=kararlar()}catch(e){console.log('::warning::yapay zekâ kararları okunamadı, yalnız sonuçlar işlenir')}
  const acik=()=>Object.keys(F).flatMap(al=>{const x=E[al]?.v==='ai'?E[al].T.at(-1)?.l.at(-1):null;return x&&!x.s?legs(al,x):[]});let R=V.R;
  const kos=()=>{for(const al of Object.keys(F))E[al]=seri(al,E[al],Y,V,now,R)};kos();if(HIZ&&acik().length){R=await hizli(acik(),V);kos()}
  for(const al of Object.keys(F)){const s=JSON.stringify(E[al])+'\n';if(!existsSync(F[al])||readFileSync(F[al],'utf8')!==s)writeFileSync(F[al],s);const T=E[al].T.at(-1);console.log(`${al}: ${E[al].T.length}. deneme, ${T.l.length} adım, ${T.p} puan`)}
  if(HIZ&&acik().some(b=>!b.r&&now>b.t-20*6e4&&now<b.t+5*36e5))console.log('BEKLE')}
