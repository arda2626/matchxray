// Güç modeli: bütün geçmiş maçları tarih sırasıyla oynatır, her maçtan sonra takımların güçlerini günceller.
import {SPO} from './ligler.mjs';
const poi=(l,n=10)=>{const r=[Math.exp(-l)];for(let k=1;k<=n;k++)r.push(r[k-1]*l/k);return r};
export function dc(lh,la,rho=0){const x=poi(lh),y=poi(la),p=[0,0,0];let s=0,o=0,b=0;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){let v=x[i]*y[j];if(i<2&&j<2)v*=i&&j?1-rho:i?1+la*rho:j?1+lh*rho:1-lh*la*rho;s+=v;p[i>j?0:i===j?1:2]+=v;if(i+j>2)o+=v;if(i&&j)b+=v}return{p:p.map(v=>v/s),over:o/s,both:b/s}}
export const Fi=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-d:d};
// maç: {t,lg,h,a,s:[ev,dep],sut:[..],is:[isabetli..],kr:[kırmızı..],n:tarafsız,Lh,La: takımların ligi}
export const FP={k:.026,ks:.009,w:.35,cay:1,ilk:-.27,yeni:5,hk:.001,ck:0,rho:-.05,conv:.34};
export function futbol(M,P=FP){
  const A={},D={},N={},S={},C={},H={},son={},sez={},av=k=>C[k]??=[Math.log(1.3)],ev=k=>H[k]??=.2;
  const hz=(t,L,yil,ilkSezon)=>{if(A[t]==null){A[t]=ilkSezon?0:P.ilk;D[t]=ilkSezon?0:P.ilk;N[t]=0;sez[t]=yil}else if(sez[t]!==yil){A[t]*=P.cay;D[t]*=P.cay;N[t]=Math.min(N[t],4);sez[t]=yil}};
  const tah=m=>{const Lh=m.Lh,La=m.La,c=(av(Lh)[0]+av(La)[0])/2,h=m.n?0:(ev(Lh)+ev(La))/2,x=((S[Lh]||0)-(S[La]||0));
    return[Math.exp(c+h/2+(A[m.h]||0)-(D[m.a]||0)+x),Math.exp(c-h/2+(A[m.a]||0)-(D[m.h]||0)-x)]};
  const gor={};
  const isle=(m,yaz)=>{const y=new Date(m.t-181*864e5).getUTCFullYear(),k0=gor[m.Lh]??=y;hz(m.h,m.Lh,y,k0===y);hz(m.a,m.La,y,(gor[m.La]??=y)===y);
    const l=tah(m);if(yaz)yaz(m,l,Math.min(N[m.h],N[m.a]));if(!m.s)return;
    let g=m.s.map(Number);if(m.is&&m.is[0]!=null&&m.is[1]!=null&&m.is[0]+m.is[1]>0){const q=[0,1].map(i=>P.conv*m.is[i]*.75+.1*.25*(m.sut[i]??m.is[i]*2.8)*1);g=[0,1].map(i=>P.w*g[i]+(1-P.w)*q[i])}
    const e=[0,1].map(i=>Math.max(-2.5,Math.min(2.5,g[i]-l[i]))),ku=t=>P.k*(1+P.yeni/(1+N[t]*.6));
    A[m.h]+=ku(m.h)*e[0];D[m.a]-=ku(m.a)*e[0];A[m.a]+=ku(m.a)*e[1];D[m.h]-=ku(m.h)*e[1];N[m.h]++;N[m.a]++;
    if(m.Lh!==m.La){const z=P.ks*(e[0]-e[1]);S[m.Lh]=(S[m.Lh]||0)+z;S[m.La]=(S[m.La]||0)-z}
    else{av(m.Lh)[0]+=P.ck*(m.s[0]+m.s[1]-l[0]-l[1])/2;if(!m.n)H[m.Lh]=ev(m.Lh)+P.hk*(e[0]-e[1])}};
  return{isle,tah,A,D,N,S,C,H}}
// ayarlar 2025 maçlarında seçildi, 2026 maçlarında sınandı
export const SP={nb:{k:.0413,cay:.45,H:1.84,sig:14.3,b2b:3,cap:83,yeni:4,kt:.075},el:{k:.0188,cay:.75,H:3.04,sig:8.15,b2b:0,cap:44,yeni:1,kt:.05},nf:{k:.1138,cay:.7,H:1.36,sig:13.54,b2b:0,cap:21,yeni:.5,kt:.0625},nh:{k:.015,cay:.2,H:.3,sig:2.35,b2b:.5,cap:7,yeni:0,kt:.02},gl:{k:.035,cay:.5,H:2.5,sig:18,b2b:2,cap:83,yeni:3,kt:.075},bl:{k:.035,cay:.2,H:1.5,sig:15,b2b:2,cap:60,yeni:1,kt:.075}};
// voleybol: güç, set farkı ile sayı farkının karışımından; 2.402 maçın sınavında kazananı %74 bildi
for(const l of['va','vb','vc','vl','vd','vf','vm','vn','vg','vh','vi','vj'])SP[l]={k:.1,cay:.75,H:.2,sig:2,b2b:0,cap:4,yeni:3,kt:0};
// ber: berabere bitebilen sporlar
const SPG={hen:{k:.04,cay:.6,H:1.8,sig:5.6,b2b:0,cap:18,yeni:3,kt:.05,ber:1},rug:{k:.045,cay:.6,H:4,sig:14,b2b:0,cap:45,yeni:3,kt:.05,ber:1},bey:{k:.012,cay:.5,H:.2,sig:4.3,b2b:0,cap:12,yeni:2,kt:.02},afl:{k:.05,cay:.6,H:7,sig:36,b2b:0,cap:100,yeni:3,kt:.05},mma:{k:0,cay:1,H:0,sig:1,b2b:0,cap:1,yeni:0,kt:0}};
for(const l in SPO)SP[l]=SPO[l][3]==='vol'?SP.va:SPO[l][3]==='hok'?{...SP.nh,k:.03,cay:.4}:SPG[SPO[l][3]]||{k:.035,cay:.5,H:2.8,sig:13,b2b:1,cap:50,yeni:3,kt:.075};
export const marj=(l,m)=>(/^v[abcdfghijlmn]$/.test(l)&&!SPO[l]||SPO[l]?.[3]==='vol')&&m.length===10?[.3*(m[4]-m[5])+(m[8]+m[9]?14*(m[8]-m[9])/(m[8]+m[9]):0),0]:[m[4],m[5]];
export function fark(P){const R={},O={},N={},sez={},son={};let ort=null;
  const tah=m=>{const f=t=>son[t]&&m.t-son[t]<30*36e5?1:0;return{mu:(R[m.h]||0)-(R[m.a]||0)+(m.n?0:P.H)-P.b2b*(f(m.h)-f(m.a)),t:(ort??0)*2+(O[m.h]||0)+(O[m.a]||0)}};
  const isle=(m,yaz)=>{const y=new Date(m.t-200*864e5).getUTCFullYear();for(const t of[m.h,m.a])if(sez[t]!==y){R[t]=(R[t]||0)*P.cay;O[t]=(O[t]||0)*P.cay;N[t]=0;sez[t]=y}
    if(m.s&&ort===null)ort=(m.s[0]+m.s[1])/2;const z=tah(m);if(yaz)yaz(m,z,Math.min(N[m.h],N[m.a]));if(!m.s)return;
    const d=Math.max(-P.cap,Math.min(P.cap,m.s[0]-m.s[1])),e=d-z.mu,et=Math.max(-P.cap*2,Math.min(P.cap*2,m.s[0]+m.s[1]-z.t)),ku=t=>1+P.yeni/(1+N[t]*.4);
    R[m.h]+=P.k*ku(m.h)*e;R[m.a]-=P.k*ku(m.a)*e;O[m.h]+=P.kt*ku(m.h)*et/2;O[m.a]+=P.kt*ku(m.a)*et/2;ort+=.004*et;N[m.h]++;N[m.a]++;son[m.h]=son[m.a]=m.t};
  return{isle,tah,R,O,N}}
