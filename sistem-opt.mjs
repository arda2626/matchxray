// SİSTEM TAHMİNLERİ OPTİMİZASYONU (kullanıcı isteği, 29 Aralık 2026). Tahmin motoruna ve Sistem Havuzu'na dokunmaz, onların üstünde ayrı katmandır. Çıktı: kupon.json OPT
// 96 saatteki bütün uygun futbol maçlarında yalnız belirlenen özel piyasalara bakar; güven, dengeli ve yüksek oranlı olmak üzere en çok üç farklı sistem kurar. node sistem-opt.mjs
// Sınav (2.980 maç, 12 lig): bütün piyasalarda yazılan ihtimal tutana yakın ya da biraz altında. İkinci yarı 1,5 üst ve iki yarı 1,5 üst belirgin düşük yazıldığı için yalnız onlara küçük düzeltme var (DUZ).
// Bu piyasaların bahis oranı ve maç öncesi xG verisi kaynaklarımızda yok; bu yüzden "değer" hesaplanmaz, üçüncü sistem yalnızca daha yüksek denk oranlıdır.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import './sistem.js';
const {kombin,enAz}=globalThis.SISTEM,SAAT=36e5;
export const DUZ={y1:.2,bh15:.18};
// ORT: bu sonuç 2.980 maçın kaçında çıktı
export const ORT={sp21:.028,sp12:.025,bh15:.204,bhkg:.069,i1:.389,y1:.515,gh0:.324,gh2:.234,g45:.189,g6:.084,g7:.035,sc:.062};
const poi=(l,n=9)=>{const x=[Math.exp(-l)];for(let i=1;i<n;i++)x.push(x[i-1]*l/i);return x},ust=(l,n)=>1-poi(l,n).reduce((a,b)=>a+b,0),var_=l=>1-Math.exp(-l),duz=(p,b)=>1/(1+Math.exp(-(Math.log(p/(1-p))+b)));
// bir maçın bütün özel tahminleri. l: [ev, dep] gol beklentisi; golün %45'i ilk yarıda
export function piyasalar(l,[h,a]=['Ev','Dep']){if(!(l?.[0]>0&&l?.[1]>0))return[];const[A,B,C,D]=[l[0]*.45,l[1]*.45,l[0]*.55,l[1]*.55],a1=poi(A,8),b1=poi(B,8),c2=poi(C,8),d2=poi(D,8),t=l[0]+l[1];let s21=0,s12=0;const S=[];
  a1.forEach((p,i)=>b1.forEach((q,j)=>c2.forEach((r,x)=>d2.forEach((u,y)=>{const v=p*q*r*u;if(i<j&&i+x>j+y)s21+=v;if(i>j&&i+x<j+y)s12+=v;if(v>.02&&i+j<4)S.push([v,i,j,i+x,j+y])}))));S.sort((x,y)=>y[0]-x[0]);
  return[['sp21','İY/MS 2/1',s21],['sp12','İY/MS 1/2',s12],['bh15','Her iki yarıda 1,5 gol üstü',ust(A+B,2)*ust(C+D,2)],['bhkg','Her iki yarıda KG Var',var_(A)*var_(B)*var_(C)*var_(D)],['i1','İlk yarı 1,5 gol üstü',ust(A+B,2)],['y1','İkinci yarı 1,5 gol üstü',ust(C+D,2)],['gh0',h+' iki yarıda da gol atar',var_(A)*var_(C)],['gh2',a+' iki yarıda da gol atar',var_(B)*var_(D)],['g45','4,5 gol üstü',ust(t,5)],['g6','6+ gol',ust(t,6)],['g7','7+ gol',ust(t,7)],...S.slice(0,2).map(([v,i,j,x,y])=>[`sc_${i}-${j}_${x}-${y}`,`İY ${i}-${j} / MS ${x}-${y}`,v])]
    .map(([k,ad,p])=>({k,ad,p:DUZ[k]?duz(p,DUZ[k]):p})).filter(x=>x.p>.002&&x.p<1)}
// sonuç: R maç skoru, H ilk yarı skoru
export function sonucO(k,R,H){const t=R[0]+R[1];if(k==='g45')return t>4;if(k==='g6')return t>5;if(k==='g7')return t>6;if(!H)return null;const I=[R[0]-H[0],R[1]-H[1]],s=([a,b])=>a>b?1:a<b?2:0;return k==='sp21'?s(H)===2&&s(R)===1:k==='sp12'?s(H)===1&&s(R)===2:k==='bh15'?H[0]+H[1]>1&&I[0]+I[1]>1:k==='bhkg'?H[0]>0&&H[1]>0&&I[0]>0&&I[1]>0:k==='i1'?H[0]+H[1]>1:k==='y1'?I[0]+I[1]>1:k==='gh0'?H[0]>0&&I[0]>0:k==='gh2'?H[1]>0&&I[1]>0:k.startsWith('sc_')?k===`sc_${H.join('-')}_${R.join('-')}`:null}
const kok=k=>k.startsWith('sc_')?'sc':k,AILE=k=>({sp21:'donus',sp12:'donus',sc:'skor',bh15:'gol',i1:'gol',y1:'gol',g45:'gol',g6:'gol',g7:'gol',bhkg:'kg',gh0:'takim',gh2:'takim'})[kok(k)];
// üç hedef: seçimlerin ihtimal bandı ve denenecek sistemler
export const HEDEF=[{c:'guven',ad:'Güven odaklı',r:'Orta',b:[.42,.75],S:[[2,3],[3,5],[3,4]]},{c:'denge',ad:'Dengeli',r:'Yüksek',b:[.27,.5],S:[[2,3],[3,5],[3,4],[4,5]]},{c:'oran',ad:'Yüksek oranlı',r:'Çok yüksek',b:[.12,.32],S:[[2,3],[3,5],[3,4],[4,5]]}];
// M: [{id,lg,t,h,a,l,z(piyasa beklentisi var),b(bilinen lig),n(az maçlı takımın maç sayısı),g(iki takımın son maçlarındaki gol ortalaması)}]
export function sistemler(M,{now=Date.now(),saat=96,ad=()=>['Ev','Dep']}={}){const A=[];let mac=0,sec=0;
  for(const m of M){if(!(m.t>now+30*6e4&&m.t<=now+saat*SAAT)||!m.b||!m.z||!m.l||!(m.n>=8))continue;mac++;const top=m.l[0]+m.l[1],uyum=m.g>0?Math.max(0,1-Math.abs(m.g-top)/top*1.6):.4;
    for(const x of piyasalar(m.l,ad(m))){sec++;const o=ORT[kok(x.k)],f=Math.log(x.p/(1-x.p))-Math.log(o/(1-o));/* veri güveni: piyasa beklentisi 40, maç sayısı 20, son maçların uyumu 40 */const g=Math.round(40+Math.min(20,m.n*2)+40*uyum);if(f>.12&&g>=60)A.push({id:m.id,lg:m.lg,t:m.t,tk:[m.h,m.a],k:x.k,ad:x.ad,p:+x.p.toFixed(4),g,q:f+.5*(g-70)/30})}}
  const O=[],kulS=new Map,kulM=new Map;let denenen=0;
  for(const H of HEDEF){let en=null;
    // adaylar: bantta kalan, önceki sistemlerde geçmeyen seçimler; maç başına en iyi iki, tür başına en çok sekiz
    const mc={},tc={},L=A.filter(x=>x.p>=H.b[0]&&x.p<=H.b[1]&&!kulS.has(x.id+x.k)).map(x=>({...x,v:x.q-(kulM.get(x.id)||0)*.6})).sort((x,y)=>y.v-x.v).filter(x=>{const t=kok(x.k);if((mc[x.id]||0)>1||(tc[t]||0)>7)return false;mc[x.id]=(mc[x.id]||0)+1;tc[t]=(tc[t]||0)+1;return true}).slice(0,24);
    for(const[k,n]of H.S){if(O.some(o=>o.k===k&&o.n===n))continue;
      for(const l of kombin(L,n)){denenen++;if(new Set(l.map(x=>x.id)).size<n||new Set(l.flatMap(x=>x.tk)).size<n*2)continue;
        const tur={},ai={},lg={};let c=0;for(const x of l){const t=kok(x.k);tur[t]=(tur[t]||0)+1;ai[AILE(x.k)]=(ai[AILE(x.k)]||0)+1;lg[x.lg]=(lg[x.lg]||0)+1}
        // aynı türün, aynı ligin ve önceki sistemdeki maçın tekrarı puan kırar; önceki sistemlerle en çok bir ortak maç
        for(const s of[tur,lg])for(const v of Object.values(s))c+=.18*Math.max(0,v-1);if(Object.values(tur).some(v=>v>2)||l.filter(x=>kulM.has(x.id)).length>1)continue;c+=n>3&&Object.keys(ai).length<2?.3:0;
        const p=enAz(l.map(x=>x.p),k),s=l.reduce((a,x)=>a+x.v,0)/n+.55*Math.log(p)-c;if(!en||s>en.s)en={s,k,n,l,p}}}
    if(!en)continue;for(const x of en.l){kulS.set(x.id+x.k,1);kulM.set(x.id,(kulM.get(x.id)||0)+1)}
    O.push({c:H.c,ad:H.ad,r:H.r,k:en.k,n:en.n,kol:kombin(en.l,en.k).length,p:+en.p.toFixed(4),g:Math.round(en.l.reduce((a,x)=>a+x.g,0)/en.n),l:[...en.l].sort((a,b)=>a.t-b.t).map(({id,lg,t,k,ad,p,g})=>({id,lg,t,k,ad,p,g,o:ORT[kok(k)]}))})}
  return{S:O,mac,sec,denenen}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const{oku,maclar}=await import('./hesap.mjs'),{BILINEN}=await import('./secim.mjs'),{iyBul,kupYaz}=await import('./iy.mjs');
  const J=(f,b)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8').replace(/^window\.\w+=/,'').replace(/;\s*$/,'')):b,V=oku(),E=J('kupon.json',{G:{}}),TK=J('takim.json',{}).S||{},NOT=J('zincir-not.json',{}),/* ortak tahmin havuzu: verisi zayıf ya da modelleri çok ayrışan maç sisteme girmez */HV=J('analiz.json',{}).M||{},SH=J('saha.js',{M:{}}).M||{},now=Date.now(),gun=t=>new Date(+t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),bu=gun(now),z10=t=>{const z=TK[t]?.z||[],l=[];for(let i=0;i+2<z.length&&l.length<10;i+=3)l.push(z[i+1]+z[i+2]);return l};
  E.OPT??={};
  // günde bir kez kurulur ve değişmez; ilk kuruluşta hiç uygun sistem yoksa sonraki çalışmada yeniden denenir
  if(!E.OPT[bu]?.S?.length||process.argv.includes('--yeni')){const M=maclar(V).filter(m=>m.s==='fut'&&!V.R[m.id]&&!(NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*SAAT)).map(m=>{const h=z10(m.h),a=z10(m.a),t=[...h,...a];return{id:m.id,lg:m.lg,t:m.t,h:m.h,a:m.a,l:m.l,z:!!V.PZ?.[m.id]&&!(HV[m.id]&&(HV[m.id].veri<45||HV[m.id].fark>15)),b:BILINEN.has(m.lg),n:Math.min(h.length,a.length),g:t.length?t.reduce((x,y)=>x+y,0)/t.length:0}}),r=sistemler(M,{now,ad:m=>[V.T[m.h][0],V.T[m.a][0]]});E.OPT[bu]={at:now,...r}}
  let son=0;for(const g in E.OPT)for(const s of E.OPT[g].S)for(const o of s.l){if(o.s!=null||o.t>now-100*6e4)continue;const R=V.R[o.id],m=V.M.find(m=>m[0]===o.id);if(!R){if(now-o.t>6*864e5)o.s=-1;continue}const H=/^g\d/.test(o.k)?null:m&&await iyBul(V,m,SH[o.id]?.e),v=sonucO(o.k,R,H);if(v==null){if(now-o.t>6*864e5)o.s=-1;continue}o.s=v?1:0;o.R=R.slice(0,2);if(H)o.H=H;son++}
  for(const g of Object.keys(E.OPT).sort().slice(0,-42))delete E.OPT[g];
  kupYaz(E);const q=E.OPT[bu];console.log(`sistem: ${q.mac} maç, ${q.sec} tahmin, ${q.denenen} kombinasyon; ${q.S.map(s=>s.ad+' '+s.k+'/'+s.n).join(', ')||'uygun sistem yok'}; ${son} sonuç`)}
