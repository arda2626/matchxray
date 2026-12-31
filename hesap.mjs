// Sayfadaki ihtimal hesabının aynısı; kanal paylaşımı ve günlük güncelleme kullanır
import {readFileSync} from 'node:fs';
// nöbetçinin düzelttiği saat ve sonuçlar (nobet.mjs) her okuyucuda geçerlidir; ham=1 yalnız guncelle.mjs ve nobet.mjs için
export const nobetUygula=(V,N)=>{if(!N)return V;for(const m of[...V.M,...(V.AZ||[])])if(N.s?.[m[0]]&&!V.R[m[0]])m[4]=N.s[m[0]];for(const m of[...V.M,...(V.AZ||[])])if(N.r?.[m[0]])V.R[m[0]]??=N.r[m[0]];for(const id in N.e||{}){const i=V.M.findIndex(m=>m[0]===id);if(i>=0&&!V.R[id]){(V.IP??={})[id]=V.M[i];V.M.splice(i,1)}}return V};
export const oku=(f='veri.js',ham=0)=>{const V=JSON.parse(readFileSync(f,'utf8').replace(/^window\.VERI=/,'').replace(/;\s*$/,''));if(ham||f!=='veri.js')return V;let N=null;try{N=JSON.parse(readFileSync('nobet.json','utf8'))}catch{}return nobetUygula(V,N)};
const poi=(l,n=10)=>{const r=[Math.exp(-l)];for(let k=1;k<=n;k++)r.push(r[k-1]*l/k);return r};
export function dist(lh,la){const x=poi(lh),y=poi(la),p=[0,0,0];let over=0,both=0,sum=0;
  x.forEach((q,i)=>y.forEach((w,j)=>{const v=q*w;sum+=v;p[i>j?0:i===j?1:2]+=v;if(i+j>2)over+=v;if(i&&j)both+=v}));
  return{p:p.map(v=>v/sum),over:over/sum,both:both/sum}}
export function fit(p){let b=[1.4,1.1],st=.4;const er=(l,m)=>dist(l,m).p.reduce((s,v,i)=>s+(v-p[i]/100)**2,0);let e=er(...b);
  while(st>.002){let mv=false;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const c=[Math.max(.1,b[0]+i*st),Math.max(.1,b[1]+j*st)],f=er(...c);if(f<e){e=f;b=c;mv=true}}if(!mv)st/=2}return b}
// basketbolda toplam sayı: iki takımın attığı ve yediği sayıların lig ortalamasına göre birleşimi
export const SS={nb:18,el:17.5,gl:19.5,bl:18.5};
export const Fi=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-d:d};
export function toplam(G,lg,h,a){const z=Object.entries(G).filter(([k])=>k.startsWith(lg)).map(x=>x[1]),o=z.reduce((s,x)=>s+x[1],0)/z.reduce((s,x)=>s+x[0],0),f=k=>{const[n,p,q]=G[k];return(p+q-2*o*n)/(n+6)};return{t:2*o+f(h)+f(a),c:Math.floor(2*o)+.5}}
// Ayar: son bir yılın 23.644 maçında 2,5 üst/alt, karşılıklı gol ve 3,5 üst yüksek yüzdede yazılandan az tuttu; bu yüzdeler gerçek tutma oranına çekilir.
// Piyasa beklentisi olan maçta düzeltme yarım uygulanır. Aynı hesap index.html ve hesap.mjs'te durur.
export const kal_=(p,c,pz)=>.5+(p-.5)*(pz?(1+c)/2:c),kalU=(p,z)=>kal_(p,p>.5?.85:.65,z),kalG=(p,z)=>kal_(p,.65,z),kal3=(p,z)=>p>.5?kal_(p,.4,z):p;
// en az 2 gol ve en çok 3 gol: yüksek yüzdeler geçmişte yazılandan az tuttu (%85 → %82), gerçek orana çekilir
export const kalT=(p,k)=>p<=.5||p>=1?p:(l=>Math.min(p,1/(1+Math.exp(-(k==='o1'?.75*l+.28:.68*l+.33)))))(Math.log(p/(1-p)));
export const maclar=V=>{const S=Object.fromEntries(Object.entries(V.SP).flatMap(([k,v])=>v[1].map(l=>[l,k])));
  return V.M.map(([id,lg,h,a,t,p,l,est])=>({id,lg,h,a,t:+new Date(t),p,s:S[lg],est,l:S[lg]==='fut'?l||fit(p):0,z:V.PZ?.[id]?1:0,d:S[lg]==='fut'?(d=>({...d,over:kalU(d.over,V.PZ?.[id]),both:kalG(d.both,V.PZ?.[id])}))(dist(...(l||fit(p)))):null,n:SS[lg]&&V.G[h]&&V.G[a]?{...toplam(V.G,lg,h,a),...(V.TO?.[id]?{t:V.TO[id]}:{})}:null}))};
// i1: ilk yarı 1,5 üst, i0: ilk yarı 1,5 alt. Gollerin yaklaşık yüzde 45'i ilk yarıda atılır
export const ihtimal=(m,k)=>k==='i3'?Math.exp(-(m.l[0]+m.l[1])*.45):k==='i2'?1-ihtimal(m,'i3'):k==='i0'?1-ihtimal(m,'i1'):k==='i1'?(l=>1-Math.exp(-l)*(1+l))((m.l[0]+m.l[1])*.45):/^[UA]\d/.test(k)?(v=>k[0]==='U'?v:1-v)(Fi((m.n.t-+k.slice(1))/SS[m.lg])):/^d/.test(k)?(m.p[1]+m.p[+k[1]])/100:/^[oa]\d/.test(k)?(v=>(k[1]==='2'&&(v=1-m.d.over),k[1]==='3'&&(v=1-kal3(1-v,m.z)),k==='o1'||k==='a3'?kalT(k==='o1'?1-v:v,k):k[0]==='o'?1-v:v))(poi(m.l[0]+m.l[1],+k[1]).reduce((a,b)=>a+b)):k==='ust'?m.d.over:k==='kg'?m.d.both:m.p[+k]/100;
// MAÇIN TEK TAHMİNİ (index.html tekT ile aynı): önce ihtimali en az %75 olanlar, içlerinden ligdeki sıradan ihtimale göre en çok öne çıkan; yoksa en yüksek ihtimalli olan.
// 18.144 futbol maçlık denemede eski seçim %70, bu seçim %80 tuttu. Basketbol, voleybol gibi sporlarda kazananı yazar
/* ORTA ORAN (kullanıcı kuralı, 30 Aralık 2026): 31 Aralık'tan başlayan futbol maçlarında ana tahmin %58-%75 arasından, denk oran ortalaması 1,50 civarı. 1,5 gol üstü ve gol yönüne ters seçenek yok; aralıkta seçenek yoksa %67'ye en yakını. hesap.mjs ORTAF ile app.js ortaF aynıdır */
export const TBN={0:.43,2:.3,d0:.7,d2:.57,ust:.52,a2:.48,kg:.52,o1:.76,a3:.71},ORTAF=(L,ov)=>{const U=L.filter(o=>o.k!=='o1'&&o.p<=.95&&!(ov>=.5?['a2','a3']:['ust','kg']).includes(o.k));return U.filter(o=>o.p>=.58&&o.p<=.75).sort((a,b)=>(b.p-TBN[b.k])-(a.p-TBN[a.k]))[0]||U.sort((a,b)=>Math.abs(a.p-.667)-Math.abs(b.p-.667))[0]},tekSec=m=>{const L=(m.s==='fut'?Object.keys(TBN):['0','2']).map(k=>({k,p:ihtimal(m,k)})).sort((a,b)=>b.p-a.p);if(m.s!=='fut')return L[0];if(+m.t>=1798664400000)return ORTAF(L,m.d.over);return L.filter(o=>o.p>=.75&&o.p<=.95).sort((a,b)=>(b.p-TBN[b.k])-(a.p-TBN[a.k]))[0]||L.find(o=>o.p<=.95)};
export const tuttu=(r,k)=>/^[HA][+-]\d/.test(k)?(k[0]==='H'?r[0]-r[1]+ +k.slice(1):r[1]-r[0]+ +k.slice(1))>0:/^[UA]\d/.test(k)?(r[0]+r[1]>+k.slice(1))===(k[0]==='U'):/^d/.test(k)?(k==='d0'?r[0]>=r[1]:r[1]>=r[0]):/^[oa]\d/.test(k)?(r[0]+r[1]>+k[1])===(k[0]==='o'):k==='ust'?r[0]+r[1]>2:k==='kg'?r[0]>0&&r[1]>0:+k===(r[0]>r[1]?0:r[0]===r[1]?1:2);
// ORTAK SKOR DAĞILIMI (app.js oda ile aynı): futbolda bütün marketler tek skor tablosundan okunur; maç sonucu, 1,5 / 2,5 / 3,5 gol ve karşılıklı gol yüzdeleriyle aynı anda uyuşur. Dönen: [[ev, dep, olasılık]]
export function ortak(m){const o1=ihtimal(m,'o1'),o2=ihtimal(m,'ust'),o3=1-ihtimal(m,'a3'),kg=m.d.both,x=poi(m.l[0]),y=poi(m.l[1]),s=[];x.forEach((q,h)=>y.forEach((w,a)=>s.push([h,a,q*w])));
  const g=[o1>=o2&&o2>=o3?[t=>Math.max(0,Math.min(3,t[0]+t[1]-1)),[1-o1,o1-o2,o2-o3,o3]]:[t=>t[0]+t[1]>2?1:0,[1-o2,o2]],[t=>t[0]&&t[1]?1:0,[1-kg,kg]],[t=>t[0]>t[1]?0:t[0]===t[1]?1:2,m.p.map(v=>v/100)]];
  for(let n=0;n<40;n++)for(const[f,hd]of g){const T=hd.map(()=>0);for(const t of s)T[f(t)]+=t[2];for(const t of s){const k=f(t);t[2]*=T[k]?Math.max(1e-6,hd[k])/T[k]:0}}
  const top=s.reduce((v,t)=>v+t[2],0);for(const t of s)t[2]/=top;return s.sort((q,w)=>w[2]-q[2])}
export const ortakP=(m,f)=>ortak(m).reduce((v,[h,a,q])=>v+(f(h,a)?q:0),0);
