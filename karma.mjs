// KARMA KOMBİNE (kullanıcı isteği, 2 Ocak 2027): tahmini olan bütün sporlardan günde üç liste. Toplam oran: güvenli 2-3, orta 3-6, riskli 6-15.
// Yeni tahmin üretilmez: her maçın sitedeki ana tahmini (hesap.mjs tekSec) kullanılır, bu yüzden hiçbir yerde ters düşmez. Bir maç tek listede geçer.
// Oran: kaynakta varsa odur; yoksa ihtimalden bahis payı düşülerek yaklaşık hesaplanır (y:1, ekranda "Yaklaşık oran"). Hiçbir seçim 1,30 altında olamaz (kullanıcı kuralı).
// Spor son 30 günde söylediğinden az tuttuysa ihtimal düşürülür, hiç yükseltilmez. Sonucu düzenli gelmeyen lig alınmaz. Tahmini olmayan spor (tenis gibi) girmez.
// Liste yayınlandıktan sonra değişmez; tutmayan da durur. Kayıt: karma.json (elle değiştirilmez). node karma.mjs | --kuru
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {oku,maclar,tekSec,tuttu} from './hesap.mjs';import {tutar,adi} from './havuz.mjs';import {marketler} from './karar.mjs';
const SAAT=36e5,yuv=(v,k=4)=>+v.toFixed(k),carp=a=>a.reduce((x,y)=>x*y,1);
export const KUR=Object.freeze({tur:{g:{oran:[2,3],mac:[2,3],spor:2,ayni:1,p:.6},o:{oran:[3,6],mac:[3,5],spor:3,ayni:2,p:.55},r:{oran:[6,15],mac:[5,8],spor:4,ayni:3,p:.52}},pay:.94,enAzOran:1.3,enCokP:.723,enAzSonuc:4,enAzSpor:15,enAzGuven:60,once:30,sonSaat:7,acilis:9,sporBasi:6});
// tanınan ligler öne geçer
const BIL=new Set('tr cl ue en es it de fr ck nl pt be sc gr sa el nb gl bl cd eu nf nh'.split(' '));
export const gun=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
// sitedeki kısa kodları ortak yazıma çevirir: ust ve o2 = 2,5 üstü, a3 = 3,5 altı
export const kod=k=>k==='ust'?'U2.5':/^o\d$/.test(k)?'U'+k[1]+'.5':/^a\d$/.test(k)?'A'+k[1]+'.5':k;
// sporun son 30 gündeki sapması: [adet, söylenen, tutan]
export function sapma(V,M,now){const S={};for(const m of M){const r=V.R[m.id];if(!r||m.t>now||m.t<now-30*24*SAAT)continue;const t=tekSec(m);if(!t)continue;const q=S[m.s]??=[0,0,0];q[0]++;q[1]+=t.p;q[2]+=+!!tuttu(r,t.k)}return S}
export function adaylar({V,M,A={},now}){const S=sapma(V,M,now),LR={},son=+new Date(gun(now)+`T0${KUR.sonSaat}:00+03:00`)+24*SAAT,L=[];for(const m of M)if(V.R[m.id]&&m.t>now-21*24*SAAT)LR[m.lg]=(LR[m.lg]||0)+1;
  for(const m of M){if(m.t<now+KUR.once*6e4||m.t>son||V.R[m.id]||V.IP?.[m.id]||!(LR[m.lg]>=KUR.enAzSonuc))continue;const t=tekSec(m),s=S[m.s];if(!t||!s||s[0]<KUR.enAzSpor)continue;const a=A[m.id];if(a&&a.guven<KUR.enAzGuven)continue;
    const p=t.p+Math.min(0,(s[2]-s[1])/s[0]*s[0]/(s[0]+50)),k=kod(t.k),g=marketler(m,V.ORAN?.[m.id]).find(x=>x.k===k)?.o,o=yuv(g||KUR.pay/p,2);if(p>KUR.enCokP||p<.52||o<KUR.enAzOran)continue;
    L.push({id:m.id,k,ad:adi(k,m.s,V.T[m.h][0],V.T[m.a][0]),h:V.T[m.h][0],a:V.T[m.a][0],t:m.t,s_:m.s,lg:m.lg,p:yuv(p),o,...(g?{}:{y:1}),n:p+(g?.02:0)+(a?.03+(a.guven-80)/1e3:0)+(BIL.has(m.lg)?.05:0)})}return L}
export function sec(A,tr){const{oran:[lo,hi],mac:[n0,n1],spor,ayni,p}=KUR.tur[tr],U=A.filter(x=>x.p>=p),K={};for(const x of[...U].sort((a,b)=>b.n-a.n||(a.id<b.id?-1:1)))if((K[x.s_]??=[]).length<KUR.sporBasi)K[x.s_].push(x);const G=Object.values(K).flat(),var_=Object.keys(K).length,en=Math.min(spor,var_);if(var_<2)return null;
  let b=null;const orta=Math.sqrt(lo*hi),y=(i,L,o)=>{if(L.length>=n0&&o>=lo){const c=new Set(L.map(x=>x.s_)).size;if(c>=en){const s=L.reduce((a,x)=>a+x.n,0)/L.length+c*.05-Math.abs(Math.log(o/orta))*.03;if(!b||s>b.s+1e-9)b={s,L:[...L]}}}if(L.length>=n1)return;for(let n=i;n<G.length;n++){const x=G[n];if(o*x.o>hi||L.filter(q=>q.s_===x.s_).length>=ayni)continue;L.push(x);y(n+1,L,o*x.o);L.pop()}};
  y(0,[],1);return b&&b.L.sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1))}
export function calis({V,A={},E={G:{}},now=Date.now()}){const G=structuredClone(E.G||{}),M=maclar(V);
  for(const c of Object.values(G)){for(const x of c.L)if(x.s==null&&x.t<=now){const r=V.R[x.id];x.s=r?+!!tutar(r,x.k):V.IP?.[x.id]||now-x.t>4*24*SAAT?-1:null;if(r)x.r=r.slice(0,2)}if(c.s==null){const s=c.L.map(x=>x.s);if(s.includes(0))c.s=0;else if(s.every(v=>v!=null))c.s=s.includes(1)?1:-1}}
  const g=gun(now),saat=+new Date(now).toLocaleTimeString('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit'}).slice(0,2);if(saat<KUR.acilis)return{at:now,G};const on=new Set(Object.entries(G).filter(([k])=>k.startsWith(g)).flatMap(([,c])=>c.L.map(x=>x.id))),L=adaylar({V,M,A,now});
  for(const tr of['g','o','r']){if(G[g+' '+tr])continue;const b=sec(L.filter(x=>!on.has(x.id)),tr);if(!b)continue;for(const x of b)on.add(x.id);G[g+' '+tr]={tr,c:now,o:yuv(carp(b.map(x=>x.o)),2),p:yuv(carp(b.map(x=>x.p))),L:b.map(({n,s_,...x})=>({...x,sp:s_,s:null})),s:null}}
  return{at:now,G}}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const J=(f,d)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d,r=calis({V:oku(),A:J('analiz.json',{M:{}}).M,E:J('karma.json',{G:{}})});
  for(const[g,c]of Object.entries(r.G).sort().slice(-3))console.log('KARMA',g,'oran',c.o,'ihtimal',c.p,c.L.map(x=>`[${x.sp}] ${x.h} - ${x.a}: ${x.ad} ${x.o}${x.y?' yaklaşık':''} %${Math.round(x.p*100)}`).join(' | '));
  if(!process.argv.includes('--kuru'))writeFileSync('karma.json',JSON.stringify(r).replace(/("\d{4}-\d\d-\d\d [gor]":)/g,'\n$1')+'\n')}
