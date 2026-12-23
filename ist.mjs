// Korner ve kart istatistiği: node ist.mjs yeni.json
// cek.mjs'in topladığı biten maçları ist-ham.json'a ekler, sayfanın okuduğu ist.js'i yazar.
// Ham kayıt: maç no → [gün, ev, dep, korner ev,dep, sarı ev,dep, kırmızı ev,dep, faul ev,dep, skor ev,dep]
// Katsayılar bu sezonun 1.199 maçında, her maç yalnızca kendinden önceki maçlarla hesaplanarak seçildi:
// daha çok korneri kimin kullanacağını %65 bildi (hep ev sahibi dense %60). Toplam korner ve kartta lig ortalamasından az farkla iyi.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),F='ist-ham.json',H=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{},yeni=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')).ist||{}:{};
for(const[l,m]of Object.entries(yeni)){H[l]??={};for(const[id,x]of Object.entries(m))if(x.length===13&&x.slice(3).every(v=>Number.isInteger(v)&&v>=0&&v<60))H[l][id]=x}
// yeni sezon başlayınca eski sezon kendiliğinden çıkar
const gun=x=>+new Date(x[0]),son=Math.max(0,...Object.values(H).flatMap(m=>Object.values(m).map(gun))),yil=new Date(son).getUTCMonth()>=6?new Date(son).getUTCFullYear():new Date(son).getUTCFullYear()-1;
for(const l in H)for(const id in H[l])if(gun(H[l][id])<Date.UTC(yil,6,1))delete H[l][id];
const lig=k=>/^[A-Z]/.test(k)?'en':k.slice(0,2),L={},T={};
for(const[l,m]of Object.entries(H)){const a=Object.values(m).sort((x,y)=>gun(x)-gun(y));if(a.length<10)continue;const o=f=>a.reduce((s,x)=>s+f(x),0)/a.length;
  L[l]=[o(x=>x[3]),o(x=>x[4]),o(x=>x[5]+x[7]),o(x=>x[6]+x[8])];
  for(const x of a)[0,1].forEach(i=>{const k=x[1+i];if(!k||lig(k)!==l)return;const t=T[k]??={n:0,kf:0,ka:0,sa:0,ki:0,rk:0,fa:0,s:[]};t.n++;t.kf+=x[3+i];t.ka+=x[4-i];t.sa+=x[5+i];t.ki+=x[7+i];t.rk+=x[6-i]+x[8-i];t.fa+=x[9+i];t.s.push([x[3+i],x[5+i]+x[7+i]])})}
const lgam=z=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];let y=z,t=z+5.5;t-=(z+.5)*Math.log(t);let s=1.000000000190015;for(const q of c)s+=q/++y;return -t+Math.log(2.5066282746310005*s/z)};
// ortalaması m, varyansı m*d olan dağılımda L'den çok gelme ihtimali
const ust=(m,d,n)=>{const r=m/(d-1);let c=0;for(let k=0;k<=n;k++)c+=Math.exp(lgam(k+r)-lgam(r)-lgam(k+1)-r*Math.log(d)+k*Math.log(1-1/d));return 1-c};
const yv=v=>+v.toFixed(2),P={},S={},now=Date.now();
const bek=(m,i,K,b,f,g)=>{const[h,a]=[T[m[2]],T[m[3]]],lo=[L[lig(m[2])],L[lig(m[3])]],o=lo.map(x=>(x[i]+x[i+1])/2),z=L[m[1]]||[0,1,2,3].map(j=>(lo[0][j]+lo[1][j])/2),mh=z[i],ma=z[i+1],s=(t,k,av)=>(t[k]+K*av)/(t.n+K)/av;
  let x=mh*s(h,f,o[0])*s(a,g,o[1]),y=ma*s(a,f,o[1])*s(h,g,o[0]);const q=(mh+ma+b*(x+y-mh-ma))/(x+y);return[x*q,y*q]};
for(const t of Object.values(T))t.kt=t.sa+t.ki;
for(const m of V.M){const t=+new Date(m[4]);
  if(t<now){const x=Object.values(H[m[1]]||{}).find(x=>x[1]===m[2]&&x[2]===m[3]&&Math.abs(gun(x)-t)<3*864e5);if(x)S[m[0]]=x.slice(3,9);continue}
  if(![m[2],m[3]].every(k=>T[k]?.n>=5&&L[lig(k)]))continue;
  const k=bek(m,0,8,.5,'kf','ka'),c=bek(m,2,25,.9,'kt','rk');
  P[m[0]]=[...k,...[8,9,10].map(n=>ust(k[0]+k[1],1.22,n)),...c,...[2,3,4,5].map(n=>ust(c[0]+c[1],1.13,n))].map(yv)}
const D={T:Object.fromEntries(Object.entries(T).map(([k,t])=>[k,[t.n,t.kf,t.ka,t.sa,t.ki,t.fa,t.s.slice(-5)]])),L:Object.fromEntries(Object.entries(L).map(([k,v])=>[k,[yv(v[0]+v[1]),yv(v[2]+v[3])]])),P,S};
writeFileSync(F,'{\n'+Object.entries(H).map(([l,m])=>JSON.stringify(l)+':{\n'+Object.entries(m).map(([k,x])=>JSON.stringify(k)+':'+JSON.stringify(x)).join(',\n')+'\n}').join(',\n')+'\n}\n');
writeFileSync('ist.js','window.IST='+JSON.stringify(D)+';\n');
console.log(`Korner ve kart: ${Object.values(H).reduce((s,m)=>s+Object.keys(m).length,0)} maç, ${Object.keys(T).length} takım, ${Object.keys(P).length} yaklaşan maç`);
