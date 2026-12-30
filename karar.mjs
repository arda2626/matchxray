// MERKEZİ KARAR MOTORU 3.0 (kullanıcı kararı, 30 Aralık 2026). Altı bölümün (Günün seçkisi, Sistem Havuzu, Oran grupları, Analiz: güvenli / orta / riskli) TEK kaynağı.
// Kapsam: futbol ve basketbol, maç öncesi. Maç başına en çok BİR karar vardır; bütün bölümler aynı kaydı gösterir, hiçbiri kendi tahminini üretmez.
// Market: yalnız oran kaynağının gerçekten verdiği marketler (bugün: maç sonucu, handikap, toplam). Oranı olmayan market için seçim yazılmaz.
// Dokunmadıkları: 1.000 → 1M (zincir.mjs), 2 oran (onkat.mjs), deneysel AI (araclar/gizli.mjs), Sistem Tahminleri (sistem-opt.mjs), ana tahmin, canlı. Onları yalnız okur, onlara ters düşen seçimi almaz.
// Çıktı: karar.json (kararlar ve sürüm geçmişi) → kupon.json G + SYS, secki.json, merkez.json, merkez-kayit.json (öğrenme kaydı), golge.json (laboratuvar), denetci.json (Performance Guardian).
// node karar.mjs | --kuru (hiçbir dosya yazmaz)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {oku,maclar,ortak,Fi,SS,tuttu,tekSec} from './hesap.mjs';import {oynat} from './analiz.mjs';import {olcum,tutar,adi,aile,golge,YOK} from './havuz.mjs';
const SAAT=36e5,GUN=864e5,yuv=(v,k=4)=>+v.toFixed(k),gunu=t=>new Date(+t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),vir=x=>String(x).replace('.',',');
// ---- MERKEZİ AYAR: 30 günlük sabit dönemde (30 Aralık 2026 - 28 Ocak 2027) değişmez ----
export const AYAR=Object.freeze({surum:'3.0',ufuk:96,analizUfuk:48,enAzOran:{havuz:1.4,secki:1.5,oranGrubu:1.4,guvenli:1.4,orta:1.4,riskli:1.4},
  enAzEV:.025,seckiEV:.04,seckiTemkin:-.04,enCokAyrisma:.1,enCokFark:12,enAzVeri:65,enAzGuven:60,enAzGecmis:200,enCokSapma:.06,yakin:3,oranYas:3.5,oranEski:7,enAzP:.33,seckiEnCok:4,grup:[1.7,2.3]});
const A_=AYAR;
// ---- market ve olasılık ----
// anahtar: 0 1 2 | d0 d2 (+0,5 handikap) | U2.5 A2.5 | H-1.5 D+1.5 (H ev, D deplasman)
export const kupK=(k,s)=>/^[UA]\d/.test(k)&&s==='fut'?({'U2.5':'ust'})[k]||(k[0]==='U'?'o':'a')+Math.floor(+k.slice(1)):k[0]==='D'?'A'+k.slice(1):k;
const isaret=x=>(x>=0?'+':'')+x,yarim=x=>Math.abs(Math.abs(x)%1-.5)<1e-9;
// bahis payı çıkarılmış olasılık (üs yöntemi, oran.mjs ile aynı)
export function marjsiz(o){if(!o.every(x=>Number.isFinite(x)&&x>1))return null;const p=o.map(x=>1/x),t=p.reduce((a,b)=>a+b,0);if(t<.97||t>1.25)return null;let a=.6,b=2,k=1;for(let i=0;i<40;i++){k=(a+b)/2;p.reduce((s,v)=>s+v**k,0)>1?a=k:b=k}const q=p.map(v=>v**k),z=q.reduce((x,y)=>x+y,0);return q.map(v=>v/z)}
export const ev=(p,o)=>p*o-1;
// oran kaynağındaki bütün marketler: [anahtar, oran, marjsız olasılık, ham olasılık, market]
export function marketler(m,o){const L=[],ek=(k,x,f,mk)=>{if(x>1&&f>0)L.push({k,o:yuv(x,3),f:yuv(f),h:yuv(1/x),mk})};if(!o)return L;const y=o.moneyline;
  if(m.s==='fut'?y?.length===3&&y.every(x=>x>1):y&&y[0]>1&&y[2]>1){const i=m.s==='fut'?[0,1,2]:[0,2],q=marjsiz(i.map(j=>y[j]));if(q)i.forEach((j,n)=>ek(String(j),y[j],q[n],'Maç sonucu'))}
  const s=o.spread;if(s&&yarim(+s.line)){const q=marjsiz([s.home,s.away]);if(q)[[s.home,q[0],'H',+s.line],[s.away,q[1],'D',-s.line]].forEach(([x,f,t,l])=>{const e=m.s==='fut'&&Math.abs(l)===.5;/* -0,5 galibiyetle, +0,5 çifte şansla aynı sonuçtur */const k=e?(l<0?'':'d')+(t==='H'?0:2):t+isaret(l),v=L.find(z=>z.k===k);if(v){if(x>v.o)v.o=yuv(x,3)}else ek(k,x,f,e?'Çifte şans':'Handikap')})}
  const t=o.total;if(t&&yarim(+t.line)){const q=marjsiz([t.over,t.under]);if(q){ek('U'+t.line,t.over,q[0],'Toplam');ek('A'+t.line,t.under,q[1],'Toplam')}}return L}
export function olasilik(V,m,k){if(m.s==='fut')return ortak(m).reduce((s,[h,a,v])=>s+(tutar([h,a],k)?v:0),0);const mu=V.MU?.[m.id],sg=V.MSIG?.[m.id],t=V.MTOTAL?.[m.id],st=SS[m.lg];
  if(k==='0'||k==='2')return m.p[+k]/100;if(/^[UA]\d/.test(k)){if(!(t>0&&st>0))return null;const p=Fi((t-+k.slice(1))/st);return k[0]==='U'?p:1-p}if(!(Number.isFinite(mu)&&sg>0))return null;return Fi(((k[0]==='H'?mu:-mu)+ +k.slice(1))/sg)}
// ---- tutarlılık: gerçek sonuç kümeleri. İki seçim aynı anda tutabiliyorsa çelişki değildir (2,5 üst ile 3,5 alt gibi) ----
export function sonuc(k,[h,a]){k=String(k);let x;if(k==='g45')return h+a>4;if(k==='g6')return h+a>5;if(k==='g7')return h+a>6;if(k==='sp21')return h>a;if(k==='sp12')return a>h;if(k==='bh15')return h+a>3;if(k==='bhkg')return h>1&&a>1;if(k==='i1'||k==='y1')return h+a>1;if(k==='gh0')return h>1;if(k==='gh2')return a>1;
  if((x=/^sc_\d+-\d+_(\d+)-(\d+)$/.exec(k)))return h===+x[1]&&a===+x[2];if(/^(ust|kg|o\d|a\d)$/.test(k)||/^A[+-]/.test(k))return!!tuttu([h,a],k);return tutar([h,a],k)}
const KF=[];for(let h=0;h<10;h++)for(let a=0;a<10;a++)KF.push([h,a]);const KB=[];for(let h=60;h<=170;h+=2)for(let a=61;a<=171;a+=2)KB.push([h,a],[h+1,a]);
export const uyumlu=(s,...L)=>(s==='bas'?KB:KF).some(r=>L.every(k=>sonuc(k,r)!==false));
// zayıf taraf ve başa baş maç: taraf seçimi yazılmaz
export const taraf=k=>k==='0'||k==='d0'||/^H-/.test(k)?0:k==='2'||k==='d2'||/^[DA]-/.test(k)?2:null;
const tarafRed=(m,k)=>{const t=taraf(k),f=m.p[0]-m.p[2];return t===null?'':Math.abs(f)<A_.yakin?'başa baş maç, taraf seçilmez':t!==(f>0?0:2)?'zayıf taraf':''};
// ---- risk: olasılık, model belirsizliği, marketin geçmiş oynaklığı, veri ve güven birlikte ----
export const riskSinif=(q,g,v)=>q>=.6&&g>=72&&v>=75?'guvenli':q>=.46&&g>=62?'orta':q>=.3?'riskli':null;
export const RAD={guvenli:'Güvenli',orta:'Orta risk',riskli:'Riskli'};
// ---- bir maçın bütün marketleri: kabul edilenler ve ret nedenleri ----
export function incele(m,{V,a,C,OY={},NOT={},AJ={},diger=[],now}){const o=V.ORAN?.[m.id],R=[],red=n=>({m,L:[],R:[[null,n]]});
  if(!o||!Number.isFinite(o.updatedAt))return red('oran yok');const yas=(now-o.updatedAt)/SAAT;if(yas>A_.oranYas||yas<-.1)return red('oran eski');if(!a)return red('analiz kaydı yok');if(a.veri<A_.enAzVeri)return red('veri yetersiz');if((a.fark??0)>A_.enCokFark)return red('modeller ayrışıyor');if(a.guven<A_.enAzGuven)return red('güven düşük');
  if(NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*SAAT)return red('haber araştırması riskli dedi');if(AJ[m.id]?.c?.length)return red('uzman denetimi çelişki buldu');
  const L=[];for(const x of marketler(m,o)){const n=t=>R.push([x.k,t]);if(x.k==='1'){n('beraberlik seçilmez');continue}const t0=tarafRed(m,x.k);if(t0){n(t0);continue}const ham=olasilik(V,m,x.k);if(!(ham>0&&ham<1)){n('olasılık hesaplanamadı');continue}
    const f=aile(x.k),kv=Math.min(9,Math.floor(ham*10+1e-9)),z=C.O[m.s+'|'+f+'|'+kv];if(!z||z[0]<A_.enAzGecmis){n('geçmiş ölçümü az');continue}if(Math.abs(z[2]-z[1])>A_.enCokSapma){n('geçmişte yazıldığı kadar tutmadı');continue}
    const p=Math.min(.95,ham+(z[2]-z[1])*z[0]/(z[0]+300)),e=ev(p,x.o),oy=OY[m.s+'|'+f+'|'+kv]||0,bel=yuv(oy+(a.fark||0)/200+(100-a.veri)/1000),q=p-bel,r=riskSinif(q,a.guven,a.veri);
    const aday={k:x.k,mk:x.mk,f,ad:adi(x.k,m.s,V.T[m.h][0],V.T[m.a][0]),o:x.o,p:yuv(p),ham:yuv(ham),fp:x.f,hp:x.h,ev:yuv(e),bel,evm:yuv(ev(q,x.o)),r,n:z[0],g:yuv(z[2])};
    if(x.o<A_.enAzOran.havuz){n('oran '+vir(A_.enAzOran.havuz)+' altında');continue}if(p<A_.enAzP||!r){n('olasılık düşük');continue}if(e<A_.enAzEV){n('beklenen değer yetersiz');continue}if(Math.abs(p-x.f)>A_.enCokAyrisma){n('piyasadan aşırı ayrışıyor');continue}
    const c=diger.find(([,k])=>!uyumlu(m.s,x.k,k));if(c){n(c[0]+' ile çelişiyor');continue}
    aday.s=yuv(100*e/(x.o-1)*(a.guven/100)*(a.veri/100)-40*bel,3);L.push(aday)}
  return{m,L:L.sort((x,y)=>y.s-x.s||(x.k<y.k?-1:1)),R}}
const neden=(m,c,a)=>`xRay bu sonuca %${Math.round(c.p*100)}, piyasa %${Math.round(c.fp*100)} ihtimal veriyor. Bu tür ${c.n.toLocaleString('tr-TR')} geçmiş seçimin %${Math.round(c.g*100)} kadarı tuttu.`;
// ---- KARAR: kayıt + sürüm geçmişi. Maç başlayınca kayıt donar ----
export function kararVer({V,A,C,OY,NOT,AJ,eski={K:{}},diger=()=>[],now=Date.now()}){const K={},I={},sebep={},M=new Map(maclar(V).map(m=>[m.id,m])),say={mac:0,oranli:0,market:0,aday:0,yeni:0,degisen:0,iptal:0,bekleyen:0};
  const sur=(o,d,n)=>{(o.gec??=[]).push({v:o.v,z:now,d,n,k:o.k,o:o.o,p:o.p,ev:o.ev})};
  for(const[id,o0]of Object.entries(eski.K||{})){const o=structuredClone(o0);if(o.t<=now){if(o.d==='aktif')o.d='basladi';const r=V.R[id];if(o.s==null&&o.d!=='iptal'&&o.d!=='beklemede')o.s=r?+!!tutar(r,o.k):V.IP?.[id]?-1:now-o.t>6*GUN?-1:null;if(r)o.R=r.slice(0,2);if(now-o.t<60*GUN)K[id]=o}else I[id]=o}
  for(const m of M.values()){if(!['fut','bas'].includes(m.s)||m.t<=now||m.t>now+A_.ufuk*SAAT||V.R[m.id]||V.IP?.[m.id])continue;const e=I[m.id],yakin=m.t<now+20*6e4;say.mac++;const x=incele(m,{V,a:A[m.id],C,OY,NOT,AJ,diger:diger(m.id,m),now});if(V.ORAN?.[m.id])say.oranli++;say.market+=x.L.length+x.R.filter(r=>r[0]!==null).length;say.aday+=x.L.length;for(const[,n]of x.R)sebep[n]=(sebep[n]||0)+1;
    delete I[m.id];const b=x.L[0];
    if(!e||e.d==='iptal'){if(!b||yakin){if(e)K[m.id]=e;continue}const y=kayit(m,b,A[m.id],V,now,e);if(e){y.gec=[...(e.gec||[])];y.v=e.v+1;y.gec.push({v:e.v,z:now,d:'yeniden açıldı',n:'şartlar yeniden sağlandı',k:e.k,o:e.o,p:e.p,ev:e.ev})}K[m.id]=y;say.yeni++;continue}
    // önceki karar: aynı seçim hâlâ geçerli mi
    if(e.h!==m.h||e.a!==m.a){sur(e,'iptal','takım eşleşmesi değişti');e.d='iptal';e.v++;K[m.id]=e;say.iptal++;continue}
    if(e.t!==m.t){sur(e,'güncellendi','başlama saati değişti');e.t=m.t;e.v++}
    const ay=x.L.find(c=>c.k===e.k),mk=marketler(m,V.ORAN?.[m.id]).find(c=>c.k===e.k),yas=(now-(V.ORAN?.[m.id]?.updatedAt||0))/SAAT;
    if(ay){if(Math.abs(ay.o-e.o)>1e-6||Math.abs(ay.p-e.p)>.004||e.d!=='aktif'){if(ay.o!==e.o)(e.oh??=[]).push([now,ay.o]);if(e.d!=='aktif'||Math.abs(ay.p-e.p)>.02||Math.abs(ay.o/e.o-1)>.03){sur(e,'güncellendi',e.d!=='aktif'?'şartlar yeniden sağlandı':ay.o!==e.o?'oran değişti':'olasılık değişti');e.v++;say.degisen++}}Object.assign(e,alan(ay,A[m.id]),{o2:ay.o,d:'aktif',up:V.ORAN[m.id].updatedAt,nd:neden(m,ay,A[m.id])});K[m.id]=e;continue}
    // oran yok, eski ya da çizgi kaydı: seçim beklemeye alınır, ekranda durmaz
    if(!mk||yas>A_.oranYas){if(yas>A_.oranYas&&yas<=A_.oranEski&&e.d==='aktif'){K[m.id]=e;continue}if(e.d!=='beklemede'){sur(e,'beklemede',yas>A_.oranYas||!V.ORAN?.[m.id]?'güncel oran yok':'bahis çizgisi değişti');e.d='beklemede';e.v++;say.bekleyen++}
      if(b&&!yakin&&!(yas>A_.oranYas)){const y=kayit(m,b,A[m.id],V,now,e);y.v=e.v+1;y.gec=e.gec;K[m.id]=y;say.degisen++}else K[m.id]=e;continue}
    const n=x.R.find(r=>r[0]===e.k)?.[1]||x.R[0]?.[1]||'şartlar sağlanmıyor';sur(e,'iptal',n);
    if(b&&!yakin){const y=kayit(m,b,A[m.id],V,now,e);y.v=e.v+1;y.gec=e.gec;y.gec.at(-1).d='seçim değişti';K[m.id]=y;say.degisen++}else{e.d='iptal';e.v++;K[m.id]=e;say.iptal++}}
  // listeden düşen maç
  for(const[id,e]of Object.entries(I)){if(e.d!=='iptal'){sur(e,'iptal',M.has(id)?'maç kapsam dışında':'maç fikstürden çıktı');e.d='iptal';e.v++;say.iptal++}K[id]=e}
  return{K,say,sebep:Object.entries(sebep).sort((a,b)=>b[1]-a[1])}}
const alan=(c,a)=>({ad:c.ad,mk:c.mk,f:c.f,o:c.o,p:c.p,ham:c.ham,fp:c.fp,hp:c.hp,ev:c.ev,evm:c.evm,bel:c.bel,r:c.r,g:a.guven,vk:a.veri,fark:a.fark??0,n:c.n,gt:c.g,puan:c.s});
const kayit=(m,c,a,V,now,e)=>({v:1,mid:m.id+':'+c.k,sp:m.s,lg:m.lg,h:m.h,a:m.a,t:m.t,k:c.k,...alan(c,a),o1:c.o,o2:c.o,oa:V.ORAN[m.id].updatedAt,mv:'v1',d:'aktif',s:null,c:now,up:V.ORAN[m.id].updatedAt,nd:neden(m,c,a)});
// ---- KALİTE KATMANI (Günün seçkisi): en az 1,50 oran, belirsizlik düşülünce en çok %4 eksiye inen değer. Aynı lig ve aynı market türünden en çok iki ----
export function secki(L){const o=[],lg={},f={};for(const x of[...L].filter(x=>x.o>=A_.enAzOran.secki&&x.ev>=A_.seckiEV&&x.evm>=A_.seckiTemkin&&x.g>=70&&x.r!=='riskli').sort((a,b)=>b.puan-a.puan)){if(o.length>=A_.seckiEnCok)break;if((lg[x.lg]||0)>1||(f[x.f]||0)>1)continue;lg[x.lg]=(lg[x.lg]||0)+1;f[x.f]=(f[x.f]||0)+1;o.push(x)}return o}
// ---- GÖRÜNÜMLER: karar kaydından altı bölümün dosyaları. Başlamış ve geçmiş günlerin kaydına dokunulmaz ----
export function gorunum({K,V,kupon,seckiE,now}){const ak=Object.entries(K).filter(([,o])=>o.d==='aktif'&&o.t>now).map(([id,o])=>({id,...o})),G={},S={},SYS={},gd=o=>gunu(o.t),bas=id=>{const m=V.M.find(m=>m[0]===id);return!m||+new Date(m[4])<=now||!!V.R[id]};
  for(const[g,l]of Object.entries(kupon.G||{})){const q=l.filter(x=>x.l.some(o=>bas(o.id)));if(q.length)G[g]=q}
  for(const[g,l]of Object.entries(seckiE.G||{})){const q=l.filter(o=>o.s!=null||o.t<=now);if(q.length||g<=gunu(now))S[g]=q}
  for(const[g,l]of Object.entries(kupon.SYS||{})){const q=l.filter(o=>bas(o.id));if(q.length)SYS[g]=q}
  for(const g of[...new Set(ak.map(gd))].sort()){const L=ak.filter(o=>gd(o)===g).sort((a,b)=>b.puan-a.puan),sc=secki(L).filter(o=>!(S[g]||[]).some(x=>x.id===o.id)).slice(0,Math.max(0,A_.seckiEnCok-(S[g]||[]).length));
    if(sc.length)S[g]=[...(S[g]||[]),...sc.map(o=>({id:o.id,lg:o.lg,t:o.t,h:V.T[o.h][0],a:V.T[o.a][0],k:kupK(o.k,o.sp),ad:o.ad,p:yuv(o.p,3),oran:o.o,deger:yuv(o.ev*100,2),n:o.nd,r3:o.r,up:o.up,v3:o.v}))];
    const l=G[g]??=[],say=c=>l.filter(x=>x.c.replace(/\d+$/,'')===c).length;for(const o of L.filter(o=>o.o>=A_.enAzOran.oranGrubu)){const tek=sc[0]?.id===o.id&&!say('tek'),c=tek?'tek':o.o<A_.grup[0]?'dusuk':o.o<A_.grup[1]?'orta':'yuksek';let n=1;while(l.some(x=>x.c===(tek?'tek':c+n)))n++;l.push({c:tek?'tek':c+n,s:o.sp,v3:o.v,oranToplam:o.o,beklenenGetiri:yuv(o.ev*100,2),r3:o.r,nd:o.nd,up:o.up,l:[{id:o.id,k:kupK(o.k,o.sp),p:yuv(o.p,3),oran:o.o}]})}
    const y=L.filter(o=>o.o>=A_.enAzOran.havuz&&o.r!=='riskli').slice(0,12);if(y.length)SYS[g]=[...(SYS[g]||[]),...y.sort((a,b)=>a.t-b.t).map(o=>({id:o.id,k:kupK(o.k,o.sp),p:o.p,ad:o.ad,market:o.mk,oran:o.o,v3:o.v}))];if(!l.length)delete G[g]}
  const ML=ak.filter(o=>o.t<now+A_.analizUfuk*SAAT&&o.o>=A_.enAzOran[o.r]).sort((a,b)=>['guvenli','orta','riskli'].indexOf(a.r)-['guvenli','orta','riskli'].indexOf(b.r)||b.puan-a.puan);
  return{G,S,SYS,ML}}
// ---- DENETİM: yayından önce bütün görünümler birlikte taranır ----
export function denetle({K,G,S,SYS,ML,V,diger,now}){const H=[],W={},M=new Map(maclar(V).map(m=>[m.id,m])),ek=(y,id,k,x)=>{const m=M.get(id);if(m&&m.t>now&&!V.R[id])(W[id]??=[]).push([y,k,x])};
  for(const l of Object.values(G))for(const x of l)for(const o of x.l)ek('oran grupları',o.id,o.k,o.oran);for(const l of Object.values(S))for(const o of l)ek('seçki',o.id,o.k,o.oran);for(const l of Object.values(SYS))for(const o of l)ek('havuz',o.id,o.k,o.oran);for(const o of ML)ek('analiz',o.id,kupK(o.k,o.sp),o.o);
  for(const[id,L]of Object.entries(W)){const m=M.get(id),c=K[id];if(!c||c.d!=='aktif'){H.push([id,'merkezi kararı olmayan seçim: '+L[0][0]]);continue}const kk=kupK(c.k,c.sp);for(const[y,k,x]of L){if(k!==kk)H.push([id,y+' başka seçim gösteriyor']);if(x!==c.o)H.push([id,y+' eski oranı gösteriyor']);if(!(x>=1.4))H.push([id,y+' oran sınırının altında'])}
    if(new Set(L.map(q=>q[0])).size!==L.length)H.push([id,'aynı bölümde iki kez']);if(m.h!==c.h||m.a!==c.a||m.t!==c.t)H.push([id,'maç kimliği uyuşmuyor']);if(c.ev<A_.enAzEV)H.push([id,'beklenen değer sınırın altında']);for(const[ad,k]of diger(id,m))if(!uyumlu(m.s,c.k,k))H.push([id,ad+' ile çelişki'])}
  return{hata:H,mac:Object.keys(W).length}}
// ---- STRATEJİ LABORATUVARI: gölge stratejiler aynı maçlarda kendi seçimini kaydeder, ekrana çıkmaz, canlıya kendiliğinden geçmez ----
export const LAB=[{id:'L1',ad:'Yalnız yüksek değer',amac:'EV sınırını %2,5 yerine %6 yapmak',market:'hepsi',sec:x=>x.L.find(c=>c.ev>=.06)},{id:'L2',ad:'Piyasaya yarı yarıya çekme',amac:'xRay ile piyasa ortalamasını kullanmak',market:'hepsi',sec:x=>x.L.map(c=>({...c,p:yuv((c.p+c.fp)/2),e2:ev((c.p+c.fp)/2,c.o)})).find(c=>c.e2>=0)},{id:'L3',ad:'Yalnız toplamlar',amac:'Taraf riskini hiç almamak',market:'Toplam',sec:x=>x.L.find(c=>c.mk==='Toplam')}];
const ga=(L)=>{const b=L.filter(o=>o.s===0||o.s===1),n=b.length;if(!n)return{n:0};const g=b.map(o=>o.s?o.o1-1:-1),r=g.reduce((a,c)=>a+c,0)/n,sd=Math.sqrt(g.reduce((a,c)=>a+(c-r)**2,0)/Math.max(1,n-1)),br=b.reduce((a,o)=>a+(o.p-o.s)**2,0)/n,cl=b.filter(o=>o.o2>1);return{n,tuttu:b.filter(o=>o.s).length,roi:yuv(r,3),alt:yuv(r-1.96*sd/Math.sqrt(n),3),ust:yuv(r+1.96*sd/Math.sqrt(n),3),brier:yuv(br),clv:cl.length?yuv(cl.reduce((a,o)=>a+o.o1/o.o2-1,0)/cl.length):null}};
export {ga as olc};
export function laboratuvar({V,A,C,OY,NOT,AJ,E={G:{}},now}){const M=maclar(V).filter(m=>['fut','bas'].includes(m.s)&&m.t>now+20*6e4&&m.t<now+48*SAAT&&!V.R[m.id]),X=M.map(m=>incele(m,{V,a:A[m.id],C,OY,NOT,AJ,now})),G=structuredClone(E.G||{});
  for(const s of LAB){const g=G[s.id]??={};for(const id in g){const o=g[id];if(o.s==null&&o.t<now)o.s=V.R[id]?+!!tutar(V.R[id],o.k):V.IP?.[id]||now-o.t>6*GUN?-1:null;if(now-o.t>400*GUN)delete g[id]}for(const x of X){const c=s.sec(x),o=g[x.m.id];if(o){const y=marketler(x.m,V.ORAN?.[x.m.id]).find(z=>z.k===o.k);if(y&&now-V.ORAN[x.m.id].updatedAt<A_.oranYas*SAAT)o.o2=y.o;continue}if(c)g[x.m.id]={k:c.k,p:c.p,o1:c.o,o2:c.o,t:x.m.t,sp:x.m.s,s:null}}}return{G}}
export const labOzet=(E,canli)=>LAB.map(s=>{const o=ga(Object.values(E.G[s.id]||{})),b=ga(canli);return{id:s.id,ad:s.ad,amac:s.amac,market:s.market,...o,durum:o.n<300||b.n<300?`Gölgede, veri yetersiz (${o.n} sonuç)`:o.alt>b.roi?'Üstün görünüyor, kullanıcı onayı bekliyor':'Üstünlük kanıtlanmadı'}});
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const J=(f,d)=>{try{return existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d}catch(e){if(/karar|kupon|secki|merkez-kayit|golge/.test(f))throw Error(f+' okunamadı, geçmiş korunmak için duruldu');return d}},KURU=process.argv.includes('--kuru'),now=Date.now(),V=oku(),A=J('analiz.json',{M:{}}).M,D=J('ogrenme-deney.json',null),par=D?.par,NOT=J('zincir-not.json',{}),AJ=J('ajan.json',{}).M||{},eski=J('karar.json',{K:{}}),kupon=J('kupon.json',{G:{}}),seckiE=J('secki.json',{G:{}}),mk=J('merkez-kayit.json',{G:{}});
  // değiştirilmeyen bölümlerin aynı maçtaki seçimleri: motor bunlara ters düşmez
  const DG={},dk=(ad,id,k)=>(DG[id]??=[]).push([ad,k]);for(const[f,ad]of[['zincir.json','1.000 → 1M'],['onkat.json','2 oran serisi']])for(const s of J(f,{T:[]}).T.at(-1)?.l||[])if(!s.s)for(const o of s.l||[s])dk(ad,o.id,o.k);for(const x of Object.values(kupon.OPT||{}))for(const s of x.S||[])for(const o of s.l)if(o.s==null)dk('Sistem Tahminleri',o.id,o.k);for(const c of Object.values(J('nba-kombine.json',{G:{}}).G))if(c.d==='aktif'||c.d==='basladi')for(const o of c.L)if(o.s==null)dk('NBA kombinesi',o.id,o.k);
  const diger=(id,m)=>{const t=tekSec(m);return[...(DG[id]||[]),...(t?[['ana tahmin',t.k]]:[])]},H=oynat(J('gecmis.json',{}),V.SP,now),C=olcum(H,now),OY=par?.oy||{},ort={V,A,C,OY,NOT,AJ,now},r=kararVer({...ort,eski,diger}),gv=gorunum({K:r.K,V,kupon,seckiE,now}),dn=denetle({K:r.K,...gv,V,diger,now});
  // çelişen ya da bozuk seçim yayından çıkar; hata yaygınsa yayın durur ve son doğrulanmış dosyalar kalır
  const kotu=[...new Set(dn.hata.map(h=>h[0]))],dur=kotu.length>Math.max(2,dn.mac*.2);let g2=gv;if(kotu.length&&!dur){for(const id of kotu)if(r.K[id]){const o=r.K[id];(o.gec??=[]).push({v:o.v,z:now,d:'iptal',n:'yayın denetimi: '+dn.hata.find(h=>h[0]===id)[1],k:o.k,o:o.o,p:o.p,ev:o.ev});o.d='iptal';o.v++}g2=gorunum({K:r.K,V,kupon,seckiE,now})}
  const L=Object.values(r.K),bit=L.filter(o=>o.s===0||o.s===1),lab=laboratuvar({...ort,E:J('golge.json',{G:{}})}),son30=bit.filter(o=>o.t>now-30*GUN),eskiB=bit.filter(o=>o.t<=now-7*GUN),yeniB=bit.filter(o=>o.t>now-7*GUN),oy=Object.values(V.ORAN||{}).map(o=>now-o.updatedAt),uy=[];
  const eksik=L.filter(o=>o.d==='basladi'&&o.s==null&&now-o.t>6*SAAT).length,or=ga(bit),x7=ga(yeniB),x0=ga(eskiB);if(!oy.length||Math.min(...oy)>A_.oranYas*SAAT)uy.push('Güncel oran gelmiyor, yeni seçim yok');if(eksik)uy.push(eksik+' maçın sonucu gecikti');if(x7.n>=50&&x0.n>=50&&x7.brier>x0.brier*1.1)uy.push('Son 7 günde olasılıklar bozuldu');if(or.n>=100&&or.clv<-.02)uy.push('Kapanış oranına göre değer kaybı var');if(or.n>=200&&or.ust<0)uy.push('Getiri anlamlı biçimde ekside');
  const sic=L.filter(o=>o.d==='aktif'&&o.o1&&Math.abs(o.o/o.o1-1)>.2).length;if(sic)uy.push(sic+' seçimde oran olağandışı değişti');
  // oran aralığı, market ve lig başına ölçüm; güvenilirlik eğrisi
  const gr=f=>{const o={};for(const x of bit)(o[f(x)]??=[]).push(x);return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,ga(v)]))},kova=['fut','bas'].map(s=>[s,Array.from({length:7},(_,i)=>{const l=bit.filter(o=>o.sp===s&&Math.floor(o.p*10)===i+3);return[(i+3)*10,l.length,l.length?yuv(l.reduce((a,o)=>a+o.p,0)/l.length,3):null,l.length?yuv(l.filter(o=>o.s).length/l.length,3):null]}).filter(x=>x[1])]);
  const kalHata=s=>{const k=kova.find(x=>x[0]===s)[1],n=k.reduce((a,x)=>a+x[1],0);return n>=30?yuv(k.reduce((a,x)=>a+x[1]*Math.abs(x[2]-x[3]),0)/n,3):null};
  const DN={at:new Date(now).toISOString().slice(0,16)+'Z',surum:A_.surum,durum:dur?'durduruldu':uy.length?'uyarı':'tamam',dondurma:['2026-12-30','2027-01-28'],uyari:uy,hata:dn.hata.slice(0,20),kontrol:dn.mac,say:r.say,sebep:r.sebep.slice(0,12),aktif:L.filter(o=>o.d==='aktif').length,sonuc:or,son7:x7,son30:ga(son30),kalibrasyon:{fut:kalHata('fut'),bas:kalHata('bas'),egri:Object.fromEntries(kova)},market:gr(o=>o.mk),risk:gr(o=>o.r),oran:gr(o=>o.o1<1.7?'1,40-1,70':o.o1<2.3?'1,70-2,30':'2,30 üstü'),lig:gr(o=>o.lg),kaynak:Object.values(V.ORAN||{}).reduce((s,o)=>{const q=s[o.provider]??={mac:0,yas:null,eksik:0};q.mac++;q.yas=Math.round(Math.min(q.yas??1e9,(now-o.updatedAt)/6e4));if(!o.moneyline||!o.total||!o.spread)q.eksik++;return s},{}),lab:labOzet(lab,bit)};
  const GN=J('denetci.json',{G:{}}).G||{};GN[gunu(now)]={durum:DN.durum,aktif:DN.aktif,...r.say,n:or.n,roi:or.roi??null,brier:or.brier??null,clv:or.clv??null};for(const g of Object.keys(GN).sort().slice(0,-60))delete GN[g];DN.G=GN;
  console.log(`Karar 3.0: ${r.say.mac} maç, ${r.say.oranli} oranlı, ${r.say.market} market, ${DN.aktif} aktif karar | denetim ${dn.mac} maç, ${dn.hata.length} hata | ${DN.durum}`);if(KURU){console.log(r.sebep);for(const o of L.filter(o=>o.d==='aktif').sort((a,b)=>b.puan-a.puan))console.log(gunu(o.t),V.T[o.h][0],'-',V.T[o.a][0],'|',o.ad,'| oran',o.o,'p',o.p,'fair',o.fp,'EV',o.ev,'temkinli',o.evm,o.r,'puan',o.puan);console.log(Object.entries(g2.S).filter(([g])=>g>=gunu(now)).map(([g,l])=>g+' seçki '+l.length));process.exit()}
  writeFileSync('golge.json',JSON.stringify(lab)+'\n');writeFileSync('denetci.json',JSON.stringify(DN)+'\n');
  if(dur){console.log('::error::Karar denetimi yayını durdurdu, son doğrulanmış seçimler korunuyor: '+dn.hata.slice(0,5).map(h=>h.join(' ')).join('; '));process.exit()}
  // ilk çalışmada yerini 3.0'a bırakan seçimler silinmez, arşivlenir
  if(!existsSync('karar.json')){const y=l=>Object.fromEntries(Object.entries(l||{}).filter(([g])=>g>=gunu(now)));writeFileSync('karar-oncesi.json',JSON.stringify({at:new Date(now).toISOString(),neden:'3.0 geçişi: başlamamış eski seçimler yayından kalktı',G:y(kupon.G),SYS:y(kupon.SYS),secki:y(seckiE.G),merkez:J('merkez.json',{}).L||[],merkezKayit:mk.G})+'\n')}
  writeFileSync('karar.json',JSON.stringify({at:DN.at,surum:A_.surum,ayar:A_,K:r.K}).replace(/("\w[^"]*":\{"v":)/g,'\n$1')+'\n');
  const{kupYaz}=await import('./iy.mjs');kupYaz({...kupon,G:g2.G,SYS:g2.SYS});writeFileSync('secki.json','{"G":{\n'+Object.keys(g2.S).sort().map(g=>JSON.stringify(g)+':'+JSON.stringify(g2.S[g])).join(',\n')+'\n}}\n');
  // öğrenme kaydı (ogren.mjs aynı biçimi okur): başlamış kayıt değişmez, sonucu yazılır
  const KG={};for(const[i,o]of Object.entries(mk.G||{}))if(o.t<=now)KG[i]={...o,s:o.s??(V.R[i]?+!!tutar(V.R[i],o.k):V.IP?.[i]?-1:null)};for(const[i,o]of Object.entries(r.K)){if(o.d!=='aktif'||o.t<=now)continue;const d=A[i]?.md||{},z={k:o.k,f:o.f,ad:o.ad,p:o.p,ham:o.ham,r:o.r,t:o.t,sp:o.sp,lg:o.lg,veri:o.vk,guven:o.g,fark:o.fark,v:'v1',m3:o.v,s:null,o1:o.o1,o2:o.o2,pi:o.fp,...(d.model!=null&&/^[02]$/.test(o.k)&&A[i].k===o.k?{mo:d.model}:{})},pg=golge(par,z,o.ham);if(pg!=null)z.pg=pg;KG[i]=z}
  writeFileSync('merkez-kayit.json',JSON.stringify({G:KG})+'\n');const eM=J('merkez.json',{}),rs=x=>{const l=Object.values(KG).filter(o=>o.r===x&&(o.s===0||o.s===1));return{n:l.length,tuttu:l.filter(o=>o.s).length}};
  writeFileSync('merkez.json',JSON.stringify({at:DN.at,surum:A_.surum,mac:r.say.mac,aday:r.say.market,dagilim:Object.fromEntries(['orta','guvenli','riskli'].map(x=>[x,g2.ML.filter(o=>o.r===x).length])),L:g2.ML.map(o=>[o.id,o.ad,yuv(o.p,3),o.r,o.f,o.n,o.gt,o.k,o.o,o.ev,o.nd,o.up]),iptal:Object.entries(r.K).filter(([,o])=>(o.d==='iptal'||o.d==='beklemede')&&o.t>now).map(([i,o])=>[i,o.ad,o.d,o.gec?.at(-1)?.n||'',o.up]),kapsam:{fut:['Maç sonucu','Çifte şans','Handikap','Toplam gol'],bas:['Maç galibi','Handikap','Toplam sayı']},yok:{fut:'karşılıklı gol, takım golü, ilk ve ikinci yarı, doğru skor, tek/çift, korner, kart, oyuncu',bas:'takım toplamı, ilk yarı, çeyrek, oyuncu'},sonuc:Object.fromEntries(['orta','guvenli','riskli'].map(x=>[x,rs(x)]))})+'\n')}
