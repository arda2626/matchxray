// NBA KOMBİNESİ (kullanıcı isteği, 30 Aralık 2026). Her NBA gecesi için en çok üç kupon. Ana kupon (a): 2 maç, toplam oran 2,00-3,00, orta risk. Çok maçlı (b): 3-5 maç, toplam oran 2,00-3,40. Yüksek (y): 4-5 maç, toplam oran 4,00-7,00.
// Yüksek kupon maç azsa 3 maça iner; olmuyorsa o kupon yazılmaz. Aynı maç iki kupona girerse market türü farklıdır ve seçimler birbirine ters düşmez (kullanıcı kuralı, 30 Aralık 2026).
// Marketler: maç sonucu, handikap, toplam sayı, takım sayısı. Devre ve çeyrek skoru kaynakta olmadığı için o türler doğrulanamaz ve girmez.
// Oran: kaynağın verdiği oran varsa odur. Yoksa ihtimalden, bahis payı düşülerek yaklaşık oran hesaplanır ve ekranda "yaklaşık" yazar (y:1).
// Merkezi karara, serilere, Sistem Tahminleri'ne ve ana tahmine ters seçim alınmaz. İlk maç başlayınca kombine donar. Kayıt: nba-kombine.json (elle değiştirilmez).
// node nba.mjs | --kuru
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {oku,maclar,Fi,SS,tekSec} from './hesap.mjs';import {oynat} from './analiz.mjs';import {olcum,tutar,adi,aile} from './havuz.mjs';import {marketler,marjsiz,taraf,uyumlu} from './karar.mjs';
const SAAT=36e5,yuv=(v,k=4)=>+v.toFixed(k),yarim=x=>Math.floor(x)+.5,carp=a=>a.reduce((x,y)=>x*y,1);
export const KUR=Object.freeze({tur:{a:{oran:[2,3],mac:[[2,2]]},b:{oran:[2,3.4],mac:[[3,5]]},y:{oran:[4,7],mac:[[4,5],[3,3]]}},ortak:.02,enCokMac:8,p:[.55,.75],pay:.94,enAzEV:-.05,enAzGuven:70,enAzVeri:65,enCokFark:12,yakin:3,oranYas:3.5,erken:14,kilit:10,dusus:.05,ayniTur:2,enAzGecmis:200,enCokSapma:.06,enCokAyrisma:.1});
// NBA gecesi: Türkiye'de gece yarısını geçen maçlar bir önceki günün gecesidir
export const gece=t=>new Date(+t-12*SAAT).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const qn=p=>{let a=-6,b=6;for(let i=0;i<50;i++){const c=(a+b)/2;Fi(c)<p?a=c:b=c}return(a+b)/2};
// tek dağılım: model ile piyasanın ortası. Bir maçın bütün yüzdeleri buradan okunur, birbiriyle çelişmez
export function dagilim(V,m){const o=V.ORAN?.[m.id],mu=V.MU?.[m.id],sig=V.MSIG?.[m.id],t=V.MTOTAL?.[m.id],st=SS[m.lg];if(!o||!Number.isFinite(mu)||!(sig>0)||!(t>0))return null;const q=[],T=[],y=o.moneyline;
  if(y?.[0]>1&&y[2]>1){const p=marjsiz([y[0],y[2]]);if(p)q.push(sig*qn(p[0]))}if(o.spread){const p=marjsiz([o.spread.home,o.spread.away]);if(p)q.push(sig*qn(p[0])-+o.spread.line)}if(o.total){const p=marjsiz([o.total.over,o.total.under]);if(p)T.push(+o.total.line+st*qn(p[0]))}
  if(!q.length||!T.length)return null;const pm=q.reduce((a,b)=>a+b,0)/q.length,ay=(a,b,c)=>Math.abs(Fi((a-b)/c)-.5)<=KUR.enCokAyrisma;
  // model piyasadan aşırı ayrışıyorsa o yön (taraf ya da sayı) bu maçta kapalıdır; merkezi motorla aynı sınır
  return{mu:(mu+pm)/2,t:(t+T[0])/2,sig,st,tarafVar:ay(mu,pm,sig),sayiVar:ay(t,T[0],st)}}
export function ihtimal(d,k){const n=+k.slice(k.search(/[\d+-]/));if(k==='0')return Fi(d.mu/d.sig);if(k==='2')return Fi(-d.mu/d.sig);if(k[0]==='U')return Fi((d.t-n)/d.st);if(k[0]==='A')return Fi((n-d.t)/d.st);if(k[0]==='H')return Fi((d.mu+n)/d.sig);if(k[0]==='D')return Fi((n-d.mu)/d.sig);
  const x=+k.slice(3),p=Fi(((d.t+(k[1]==='H'?d.mu:-d.mu))/2-x)/(Math.hypot(d.sig,d.st)/2));return k[2]==='>'?p:1-p}
const im=x=>(x>0?'+':'')+x;
export function kodlar(d){const K=['0','2'],T=Math.hypot(d.sig,d.st)/2;for(const z of[-9,-6,-3,3,6,9]){const x=yarim(d.mu+z);K.push('H'+im(-x),'D'+im(x));K.push('U'+yarim(d.t+z),'A'+yarim(d.t+z))}for(const[q,m]of[['TH',(d.t+d.mu)/2],['TD',(d.t-d.mu)/2]])for(const z of[-6,-4,-2,2,4,6])K.push(q+'>'+yarim(m+z),q+'<'+yarim(m+z));return[...new Set(K)]}
// aynı maçta ters yön: taraf ya da sayı yönü
const yon=k=>/^U|^o\d|^ust|^T.>/.test(k)?1:/^A\d|^T.</.test(k)?-1:0;
export const ters=(a,b)=>{const x=taraf(a),y=taraf(String(b).replace(/^A([+-])/,'D$1'));return x!==null&&y!==null&&x!==y||yon(a)*yon(b)<0||!uyumlu('bas',a,b)};
export const tur=k=>/^[02]$/.test(k)?'Maç sonucu':/^[HD]/.test(k)?'Handikap':k[0]==='T'?'Takım sayısı':'Toplam sayı';
export function adaylar(m,{V,a,C,NOT={},AJ={},diger=[],now}){const o=V.ORAN?.[m.id];if(!o||now-o.updatedAt>KUR.oranYas*SAAT||!a||a.veri<KUR.enAzVeri||a.guven<KUR.enAzGuven||(a.fark??0)>KUR.enCokFark||NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*SAAT||AJ[m.id]?.c?.length)return[];
  const d=dagilim(V,m);if(!d)return[];const G=new Map(marketler(m,o).map(x=>[x.k,x.o])),L=[];
  for(const k of new Set([...G.keys(),...kodlar(d)])){if(/^([02]$|[HDT])/.test(k)&&!d.tarafVar||/^[UAT]/.test(k)&&!d.sayiVar)continue;const s=taraf(k);if(s!==null&&(Math.abs(m.p[0]-m.p[2])<KUR.yakin||s!==(m.p[0]>m.p[2]?0:2)||s!==(d.mu>0?0:2)))continue;
    // zayıf tarafa artı handikap: iki takım yakın değilse yazılmaz (ana tahminle ters görünür)
    if(/^[HD]\+/.test(k)&&(k[0]==='H'?0:2)!==(m.p[0]>m.p[2]?0:2))continue;
    const h=ihtimal(d,k),z=C.O['bas|'+aile(k)+'|'+Math.min(9,Math.floor(h*10+1e-9))];if(!z||z[0]<KUR.enAzGecmis||Math.abs(z[2]-z[1])>KUR.enCokSapma)continue;const p=h+Math.min(0,(z[2]-z[1])*z[0]/(z[0]+300)); // geçmişte az tuttuysa düşürülür, yükseltilmez
    if(p<KUR.p[0]||p>KUR.p[1])continue;const g=G.get(k),x=g||yuv(KUR.pay/p,2),e=p*x-1;if(e<KUR.enAzEV-(g?0:.02)||x<1.3)continue;if(diger.some(([,q])=>ters(k,q)))continue;
    L.push({id:m.id,k,tr:tur(k),ad:adi(k,'bas',V.T[m.h][0],V.T[m.a][0]),p:yuv(p),o:yuv(x,2),...(g?{}:{y:1}),e:yuv(e),h:m.h,a:m.a,t:m.t,g:a.guven})}return L}
// en iyi kupon: önce değer, sonra güven. Maç başına tek seçim, aynı türden en çok iki. on: öbür kuponların seçimleri (maç -> [seçim...]); ortak maç az olsun
export function sec(A,tr='a',on={}){const{oran:[lo,hi],mac}=KUR.tur[tr],M=new Map;for(const x of A)if((on[x.id]||[]).every(k=>tur(k)!==x.tr&&!ters(k,x.k)))(M.get(x.id)||M.set(x.id,[]).get(x.id)).push(x);
  // her türün en değerlisi ve en düşük oranlısı yarışır
  const G=[...M.values()].map(l=>{const t={},o=new Set;for(const x of l)(t[x.tr]??=[]).push(x);for(const q of Object.values(t)){q.sort((a,b)=>b.e-a.e||(tr==='y'?a.p-b.p:b.p-a.p));o.add(q[0]);o.add(q.reduce((a,b)=>b.p>a.p?b:a))}return[...o]}).sort((a,b)=>Math.max(...b.map(x=>x.e+x.g/1e3))-Math.max(...a.map(x=>x.e+x.g/1e3))).slice(0,KUR.enCokMac);
  for(const[n0,n1]of mac){let b=null;const y=(i,L,o,p)=>{if(L.length>=n0&&o>=lo){const s=o*p+(L.reduce((a,x)=>a+x.g,0)/L.length-80)/1e3-KUR.ortak*L.filter(x=>on[x.id]).length;if(!b||s>b.s+1e-9)b={s,L:[...L]}}if(L.length>=n1||L.length+G.length-i<n0)return;for(let n=i;n<G.length;n++)for(const x of G[n]){if(o*x.o>hi||L.filter(q=>q.tr===x.tr).length>=KUR.ayniTur)continue;L.push(x);y(n+1,L,o*x.o,p*x.p);L.pop()}};
    y(0,[],1,1);if(b)return b.L.sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1))}return null}
const topl=L=>({o:yuv(carp(L.map(x=>x.o)),2),p:yuv(carp(L.map(x=>x.p)))});
export function calis({V,A,C,NOT,AJ,diger=()=>[],E={G:{}},now=Date.now()}){const G=structuredClone(E.G||{}),S={};
  for(const c of Object.values(G)){for(const x of c.L)if(x.s==null&&x.t<=now){const r=V.R[x.id];x.s=r?+!!tutar(r,x.k):V.IP?.[x.id]||now-x.t>6*24*SAAT?-1:null;if(r)x.r=r.slice(0,2)}
    if(c.d==='aktif'&&c.L[0].t<=now+KUR.kilit*6e4)c.d='basladi';if(c.d==='basladi'&&c.s==null){const s=c.L.map(x=>x.s);if(s.includes(0))c.s=0;else if(!s.includes(null)&&!s.includes(undefined))c.s=s.includes(1)?1:-1}}
  for(const m of maclar(V))if(m.lg==='nb'&&m.t>now-24*SAAT&&m.t<now+48*SAAT&&!V.IP?.[m.id])(S[gece(m.t)]??=[]).push(m);
  for(const[g0,M]of Object.entries(S))for(const tr of['a','b','y']){const ad_=q=>q==='a'?g0:g0+' '+q,g=ad_(tr),on={},once=new Set;for(const q of['a','b','y'])if(q!==tr&&G[ad_(q)]&&G[ad_(q)].d!=='iptal')for(const x of G[ad_(q)].L){(on[x.id]??=[]).push(x.k);if(q<tr)once.add(x.id+x.tr)}const c=G[g],alt=KUR.tur[tr].oran[0];if(c&&c.d==='basladi'||Math.min(...M.map(m=>m.t))>now+KUR.erken*SAAT)continue;const U=M.filter(m=>m.t>now+KUR.kilit*6e4&&!V.R[m.id]);if(!c&&!U.length)continue;const L=U.flatMap(m=>adaylar(m,{V,a:A[m.id],C,NOT,AJ,diger:diger(m.id,m),now}));let n='';
    if(c?.d==='aktif'){for(const x of c.L){const m=M.find(m=>m.id===x.id),q=L.find(q=>q.id===x.id&&q.k===x.k);if(!m){n='maç listeden çıktı';break}
        if(q&&!q.y===!x.y&&q.p>=x.p-KUR.dusus){x.p1??=x.p;x.p=q.p;x.o=q.o;x.t=m.t;continue}
        // güncel oran gelmediyse eldeki kayıt durur; oran gelip şartı bozduysa seçim değişir
        if(now-(V.ORAN?.[x.id]?.updatedAt||0)>KUR.oranYas*SAAT&&NOT?.[x.id]?.o!=='riskli')continue;n=x.ad+': şartlar değişti';break}
      if(!n&&c.L.some(x=>once.has(x.id+x.tr)))n='öbür kuponla aynı maç ve aynı market';const z=topl(c.L);if(!n&&z.o<alt)n='toplam oran sınırın altına indi';if(!n){Object.assign(c,z);continue}(c.gec??=[]).push({z:now,n,L:c.L.map(x=>[x.id,x.k,x.o,x.p]),o:c.o})}
    const b=sec(L,tr,on);if(b)G[g]={tr,d:'aktif',c:c?.c||now,z:now,v:(c?.v||0)+1,...topl(b),L:b.map(({e,g,...x})=>({...x,h:V.T[x.h][0],a:V.T[x.a][0],s:null})),s:null,...(c?.gec?{gec:c.gec}:{})};else if(c){c.d='iptal';c.n=n||c.n}}
  return{at:now,G}}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const J=(f,d)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d,now=Date.now(),V=oku(),D={},dk=(id,k)=>(D[id]??=[]).push(['',k]);
  for(const f of['zincir.json','onkat.json'])for(const s of J(f,{T:[]}).T.at(-1)?.l||[])if(!s.s)for(const o of s.l||[s])dk(o.id,/^(\d|d[02]|ust|a[23]|kg|[HA][+-]\d+\.5|[UA]\d+\.5)$/.test(o.k)?o.k:'x');for(const x of Object.values(J('kupon.json',{}).OPT||{}))for(const s of x.S||[])for(const o of s.l)if(o.s==null)dk(o.id,o.k);for(const[i,o]of Object.entries(J('karar.json',{K:{}}).K))if(o.d==='aktif')dk(i,o.k);for(const l of Object.values(J('secki.json',{G:{}}).G))for(const o of l)if(o.x&&o.s==null)dk(o.id,o.k);
  const diger=(id,m)=>{const t=tekSec(m);return[...(D[id]||[]),...(t?[['',t.k]]:[])]},r=calis({V,A:J('analiz.json',{M:{}}).M,C:olcum(oynat(J('gecmis.json',{}),V.SP,now),now),NOT:J('zincir-not.json',{}),AJ:J('ajan.json',{}).M||{},diger,E:J('nba-kombine.json',{G:{}}),now});
  for(const[g,c]of Object.entries(r.G).sort().slice(-6))console.log('NBA',g,c.d,'oran',c.o,'ihtimal',c.p,c.L.map(x=>`${x.h} - ${x.a}: ${x.ad} ${x.o}${x.y?' yaklaşık':''} %${Math.round(x.p*100)}`).join(' | '));
  if(!process.argv.includes('--kuru'))writeFileSync('nba-kombine.json',JSON.stringify(r).replace(/("\d{4}-\d\d-\d\d(?: [by])?":)/g,'\n$1')+'\n')}
