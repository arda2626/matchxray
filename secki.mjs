// secki.json: GÜNÜN SEÇKİSİ (kullanıcı isteği, 27 Aralık 2026). kupon.mjs'ten ve Açık Karne'den tamamen ayrı motor; kaydı da ayrıdır.
// Bütün piyasalara bakar, yalnız ihtimali lig ortalamasının belirgin üstünde olanı yazar. Uygun maç yoksa gün boş kalır. node secki.mjs (ist.mjs, takim.mjs ve saha.mjs'ten sonra)
// Geçmiş deneme (Aralık 2025 - Aralık 2026, 12 lig): 680 seçim, beklenen %56,1, tutan %56,0. Piyasaya karşı kâr üstünlüğü ÖLÇÜLMEDİ; sayfada "değer", "kazandırır" gibi söz yazılmaz.
// Denemede yazılandan sapan türler hiç kullanılmaz: beraberlik, ilk yarı beraberlik, 2,5 ve 5,5 kart, 1,5 gol altı
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal,tuttu} from './hesap.mjs';
import {BILINEN} from './secim.mjs';
import {iyBul} from './iy.mjs';
const V=oku(),F='secki.json',J=(f,b)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8').replace(/^window\.\w+=/,'').replace(/;\s*$/,'')):b,E=J(F,{G:{}}),IST=J('ist.js',{P:{},S:{},T:{}}),TKM=J('takim.json',{}).S||{},NOT=J('zincir-not.json',{}),SH=J('saha.js',{M:{}}).M||{},now=Date.now(),GUN=864e5,gun=t=>new Date(+t-3*36e5).toISOString().slice(0,10),bu=gun(now);
// lig ortalaması: bu sonuç 3.465 maçın kaçında çıktı
const ORT={0:.431,2:.316,d0:.684,d2:.569,ust:.562,a2:.438,o3:.326,a3:.674,kg:.561,m0:.226,m2:.143,t0:.463,t2:.374,i0:.611,i1:.389,h0:.354,h2:.264,f0:.284,f2:.189,KU8:.628,KA8:.372,KU9:.516,KA9:.484,KU10:.406,KA10:.594,SU3:.571,SA3:.429,SU4:.402,SA4:.598};
export const FARK=.12,ENCOK=4,ALT=1/2.85,UST=1/1.55,AILE={w:2,g:2,i:1,k:1,c:1},aile=k=>k[0]==='K'?'k':k[0]==='S'?'c':/^[ihf]/.test(k)?'i':/^[oauk]/.test(k)?'g':'w';
const poi=l=>{const x=[Math.exp(-l)];for(let i=1;i<9;i++)x.push(x[i-1]*l/i);return x},carp=(a,b,f)=>a.reduce((s,x,i)=>s+b.reduce((q,y,j)=>q+(f(i,j)?x*y:0),0),0);
export function hepsi(m,P){const o={};for(const k of['0','2','d0','d2','ust','a2','o3','a3','kg','i0','i1'])o[k]=ihtimal(m,k);const[A,B]=m.l.map(poi),[a,b]=m.l.map(v=>poi(v*.45)),[c,d]=m.l.map(v=>poi(v*.55));
  o.m0=carp(A,B,(i,j)=>i-j>1);o.m2=carp(A,B,(i,j)=>j-i>1);o.t0=1-A[0]-A[1];o.t2=1-B[0]-B[1];o.h0=carp(a,b,(i,j)=>i>j);o.h2=carp(a,b,(i,j)=>j>i);
  o.f0=o.f2=0;for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j){const v=a[i]*b[j];if(i>j)o.f0+=v*carp(c,d,(x,y)=>i+x>j+y);else o.f2+=v*carp(c,d,(x,y)=>j+y>i+x)}
  if(P)[8,9,10].forEach((n,i)=>{o['KU'+n]=P[2+i];o['KA'+n]=1-P[2+i]}),[3,4].forEach((n,i)=>{o['SU'+n]=P[8+i];o['SA'+n]=1-P[8+i]});return o}
const ad=(m,k)=>{const h=V.T[m.h][0],a=V.T[m.a][0],t=/2$/.test(k)?a:h;if(/^[KS][UA]/.test(k))return`${k.slice(2)},5 ${k[0]==='K'?'korner':'kart'} ${k[1]==='U'?'üstü':'altı'}`;return{0:h+' kazanır',2:a+' kazanır',d0:h+' yenilmez',d2:a+' yenilmez',ust:'2,5 gol üstü',a2:'2,5 gol altı',o3:'3,5 gol üstü',a3:'3,5 gol altı',kg:'İki takım da gol atar',i0:'İlk yarı 1,5 gol altı',i1:'İlk yarı 1,5 gol üstü'}[k]||(k[0]==='m'?t+' en az 2 farkla kazanır':k[0]==='t'?t+' en az 2 gol atar':k[0]==='h'?'İlk yarıyı '+t+' önde bitirir':'İlk yarı da maç da '+t)};
// sonuç: R skor, iy ilk yarı skoru, S [korner ev,dep, sarı ev,dep, kırmızı ev,dep]
export const sonuc=(k,R,iy,S)=>{if(k[0]==='K'||k[0]==='S'){if(!S)return null;const v=k[0]==='K'?S[0]+S[1]:S[2]+S[3]+S[4]+S[5];return(v>+k.slice(2))===(k[1]==='U')}if(/^[ihf]/.test(k)){if(!iy)return null;const s=iy[0]+iy[1],e=iy[0]>iy[1],d=iy[1]>iy[0];return k==='i0'?s<2:k==='i1'?s>1:k==='h0'?e:k==='h2'?d:k==='f0'?e&&R[0]>R[1]:d&&R[1]>R[0]}return k==='m0'?R[0]-R[1]>1:k==='m2'?R[1]-R[0]>1:k==='t0'?R[0]>1:k==='t2'?R[1]>1:tuttu(R,k)};
const fiyat=(m,k)=>{const o=V.ORAN?.[m.id];if(!o||!Number.isFinite(o.updatedAt)||now-o.updatedAt>3*36e5||now-o.updatedAt< -5000)return null;
  if(/^[02]$/.test(k)){const v=o.moneyline?.[+k];return Number.isFinite(v)?v:null}
  let aile='',line=0,side='';
  if(k==='ust'||k==='a2'){aile='goal';line=2.5;side=k==='ust'?'over':'under'}
  else if(k==='o3'||k==='a3'){aile='goal';line=3.5;side=k==='o3'?'over':'under'}
  else if(/^[KS][UA]\d+$/.test(k)){aile=k[0]==='K'?'corner':'card';line=+k.slice(2)+.5;side=k[1]==='U'?'over':'under'}
  else if(k==='d0'||k==='d2'){aile='double';side=k==='d0'?'home/draw':'draw/away'}
  else return null;
  if(aile==='goal'&&o.total&&Math.abs(+o.total.line-line)<.01){const v=o.total[side];if(Number.isFinite(v))return v}
  const all=(o.markets||[]).flatMap(book=>Object.entries(book.bets||{}).map(([name,values])=>({name,values})));
  const rx=aile==='corner'?/corner/i:aile==='card'?/card|booking/i:aile==='goal'?/goal.*over|over.*goal|total.*goal|over.?under/i:/double.?chance/i;
  for(const market of all){if(!rx.test(market.name))continue;for(const v of market.values||[]){const value=String(v.value||'').toLowerCase().replace(/\s+/g,' ').trim(),n=Number(v.oran);if(!Number.isFinite(n)||n<=1)continue;
      if(aile==='double'){if(value===side||side==='home/draw'&&/^(1x|home or draw)$/.test(value)||side==='draw/away'&&/^(x2|draw or away)$/.test(value))return n}
      else if(new RegExp('^'+side+'\\s+'+line.toFixed(1).replace('.','\\.')+'const z=TKM[t]?.z||[],l=[];for(let i=0;i+2<z.length&&l.length<10;i+=3)l.push([z[i+1],z[i+2]]);return l},yz=v=>'%'+Math.round(v*100),vr=v=>v.toFixed(1).replace('.',',');
function neden(m,k,p,P){const h=V.T[m.h][0],a=V.T[m.a][0],ust=`Bu sonuç ortalama bir maçta ${yz(ORT[k])} çıkar, burada ${yz(p)} bekliyoruz.`;
  if(k[0]==='K')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[0]+P[1])} korner bekleniyor. ${ust}`;if(k[0]==='S')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[5]+P[6])} kart bekleniyor. ${ust}`;
  if(/^[ih]/.test(k)&&k[0]==='i')return`İlk yarıda yaklaşık ${vr((m.l[0]+m.l[1])*.45)} gol bekleniyor. ${ust}`;
  const A=z10(m.h),B=z10(m.a);if(aile(k)==='g'){const L=[...A,...B],f=x=>sonuc(k,x);return(L.length>=12?`İki takımın son ${L.length} maçının ${L.filter(f).length} tanesinde böyle oldu. `:'')+ust}
  const d=/2$/.test(k),L=d?B:A,t=d?a:h,q=x=>k[0]==='t'?x[0]>1:k[0]==='d'?x[0]>=x[1]:k[0]==='m'?x[0]-x[1]>1:x[0]>x[1],n=L.filter(q).length;return(L.length>=6?`${t} son ${L.length} maçının ${n} tanesinde ${k[0]==='t'?'en az 2 gol attı':k[0]==='d'?'yenilmedi':k[0]==='m'?'en az 2 farkla kazandı':'kazandı'}. `:'')+ust}
function kur(L){const X=[];for(const m of L){const P=IST.P?.[m.id];for(const[k,p]of Object.entries(hepsi(m,P)))if(ORT[k]&&Number.isFinite(p)){const oran=fiyat(m,k);if(oran!=null&&oran>=1.30&&p*oran>=1.025)X.push({m,k,p,oran,deger:p*oran-1,f:p-ORT[k],P})}}X.sort((a,b)=>b.f-a.f);
  const u=new Set,t={},O=[],koy=(x,r)=>{u.add(x.m.id);O.push({id:x.m.id,lg:x.m.lg,t:x.m.t,h:V.T[x.m.h][0],a:V.T[x.m.a][0],k:x.k,ad:ad(x.m,x.k),p:+x.p.toFixed(3),oran:x.oran,deger:+(x.deger*100).toFixed(2),n:neden(x.m,x.k,x.p,x.P),...(r?{r:1}:{})})};
  for(const x of X){if(O.length>=ENCOK)break;const q=aile(x.k);if(x.f<FARK||x.p<ALT||x.p>UST||u.has(x.m.id)||(t[q]||0)>=AILE[q])continue;t[q]=(t[q]||0)+1;koy(x)}
  // 3,00 üstü: günde en çok bir tane, uyarıyla. Denemede 145 seçimin %32'si tuttu
  const r=X.find(x=>x.p<1/3&&x.p>=.2&&x.f>=.06&&!u.has(x.m.id));if(r&&O.length)koy(r,1);return O.sort((a,b)=>(a.r||0)-(b.r||0)||a.t-b.t)}
if(process.argv[1]?.endsWith('secki.mjs')){
  const M=maclar(V).filter(m=>m.s==='fut'&&BILINEN.has(m.lg)&&V.PZ?.[m.id]&&!V.R[m.id]&&m.t>now+30*6e4&&!(NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*36e5));let yeni=0,son=0;
  // günü başlayan seçki bir daha değişmez, silinmez
  for(let i=0;i<4;i++){const g=gun(now+i*GUN);if(g<=bu&&E.G[g])continue;const o=kur(M.filter(m=>gun(m.t)===g));if(o.length){E.G[g]=o;yeni+=o.length}else if(g>bu)delete E.G[g];else E.G[g]=[]}
  for(const g in E.G)for(const o of E.G[g]){if(o.s!=null||o.t>now-100*6e4)continue;const R=V.R[o.id],m=V.M.find(m=>m[0]===o.id);if(!R){if(now-o.t>6*GUN)o.s=-1;continue}let iy=null;if(/^[ihf]/.test(o.k)&&m)iy=await iyBul(V,m,SH[o.id]?.e);const s=sonuc(o.k,R,iy,IST.S?.[o.id]);if(s==null){if(now-o.t>6*GUN)o.s=-1;continue}o.s=s?1:0;o.R=R.slice(0,2);son++}
  writeFileSync(F,'{"G":{\n'+Object.keys(E.G).sort().map(g=>JSON.stringify(g)+':'+JSON.stringify(E.G[g])).join(',\n')+'\n}}\n');console.log(`seçki: ${yeni} yeni, ${son} sonuç`)}
,'i').test(value))return n;
    }}
  return null;
};
const z10=t=>{const z=TKM[t]?.z||[],l=[];for(let i=0;i+2<z.length&&l.length<10;i+=3)l.push([z[i+1],z[i+2]]);return l},yz=v=>'%'+Math.round(v*100),vr=v=>v.toFixed(1).replace('.',',');
function neden(m,k,p,P){const h=V.T[m.h][0],a=V.T[m.a][0],ust=`Bu sonuç ortalama bir maçta ${yz(ORT[k])} çıkar, burada ${yz(p)} bekliyoruz.`;
  if(k[0]==='K')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[0]+P[1])} korner bekleniyor. ${ust}`;if(k[0]==='S')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[5]+P[6])} kart bekleniyor. ${ust}`;
  if(/^[ih]/.test(k)&&k[0]==='i')return`İlk yarıda yaklaşık ${vr((m.l[0]+m.l[1])*.45)} gol bekleniyor. ${ust}`;
  const A=z10(m.h),B=z10(m.a);if(aile(k)==='g'){const L=[...A,...B],f=x=>sonuc(k,x);return(L.length>=12?`İki takımın son ${L.length} maçının ${L.filter(f).length} tanesinde böyle oldu. `:'')+ust}
  const d=/2$/.test(k),L=d?B:A,t=d?a:h,q=x=>k[0]==='t'?x[0]>1:k[0]==='d'?x[0]>=x[1]:k[0]==='m'?x[0]-x[1]>1:x[0]>x[1],n=L.filter(q).length;return(L.length>=6?`${t} son ${L.length} maçının ${n} tanesinde ${k[0]==='t'?'en az 2 gol attı':k[0]==='d'?'yenilmedi':k[0]==='m'?'en az 2 farkla kazandı':'kazandı'}. `:'')+ust}
function kur(L){const X=[];for(const m of L){const P=IST.P?.[m.id];for(const[k,p]of Object.entries(hepsi(m,P)))if(ORT[k]&&Number.isFinite(p))X.push({m,k,p,f:p-ORT[k],P})}X.sort((a,b)=>b.f-a.f);
  const u=new Set,t={},O=[],koy=(x,r)=>{u.add(x.m.id);O.push({id:x.m.id,lg:x.m.lg,t:x.m.t,h:V.T[x.m.h][0],a:V.T[x.m.a][0],k:x.k,ad:ad(x.m,x.k),p:+x.p.toFixed(3),n:neden(x.m,x.k,x.p,x.P),...(r?{r:1}:{})})};
  for(const x of X){if(O.length>=ENCOK)break;const q=aile(x.k);if(x.f<FARK||x.p<ALT||x.p>UST||u.has(x.m.id)||(t[q]||0)>=AILE[q])continue;t[q]=(t[q]||0)+1;koy(x)}
  // 3,00 üstü: günde en çok bir tane, uyarıyla. Denemede 145 seçimin %32'si tuttu
  const r=X.find(x=>x.p<1/3&&x.p>=.2&&x.f>=.06&&!u.has(x.m.id));if(r&&O.length)koy(r,1);return O.sort((a,b)=>(a.r||0)-(b.r||0)||a.t-b.t)}
if(process.argv[1]?.endsWith('secki.mjs')){
  const M=maclar(V).filter(m=>m.s==='fut'&&BILINEN.has(m.lg)&&V.PZ?.[m.id]&&!V.R[m.id]&&m.t>now+30*6e4&&!(NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*36e5));let yeni=0,son=0;
  // günü başlayan seçki bir daha değişmez, silinmez
  for(let i=0;i<4;i++){const g=gun(now+i*GUN);if(g<=bu&&E.G[g])continue;const o=kur(M.filter(m=>gun(m.t)===g));if(o.length){E.G[g]=o;yeni+=o.length}else if(g>bu)delete E.G[g];else E.G[g]=[]}
  for(const g in E.G)for(const o of E.G[g]){if(o.s!=null||o.t>now-100*6e4)continue;const R=V.R[o.id],m=V.M.find(m=>m[0]===o.id);if(!R){if(now-o.t>6*GUN)o.s=-1;continue}let iy=null;if(/^[ihf]/.test(o.k)&&m)iy=await iyBul(V,m,SH[o.id]?.e);const s=sonuc(o.k,R,iy,IST.S?.[o.id]);if(s==null){if(now-o.t>6*GUN)o.s=-1;continue}o.s=s?1:0;o.R=R.slice(0,2);son++}
  writeFileSync(F,'{"G":{\n'+Object.keys(E.G).sort().map(g=>JSON.stringify(g)+':'+JSON.stringify(E.G[g])).join(',\n')+'\n}}\n');console.log(`seçki: ${yeni} yeni, ${son} sonuç`)}
