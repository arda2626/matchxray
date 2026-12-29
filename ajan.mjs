// KOORDİNATÖR: maçları spor uzmanlarına dağıtır, sonuçları birleştirir, çelişkileri denetler (docs/ajan-plani.md). node ajan.mjs (analiz.mjs ve kupon.mjs'ten sonra)
// ajan.json: {at,M:{maç:{v:veri sürümü,at,s,d:durum,g:güven,c:[çelişki],ac:[açıklama],b:[bulgu]}}}; ajan-gunluk.json: çalışma kayıtları. İkisi de elle değiştirilmez
// Aynı maç aynı veri sürümüyle ikinci kez incelenmez. Yapay zekâ çağrısı yoktur; haber araştırması günlük görevde yapılır (zincir-not.json). Tahminleri değiştirmez, yalnız güveni ve uyarıları yazar
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';
import {oku,maclar} from './hesap.mjs';import {UZMAN} from './uzman.mjs';
const SAAT=36e5,SINIR=1500,ozet=x=>createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0,10),gunu=t=>new Date(t+3*SAAT).toISOString().slice(0,10);
export const surum=(m,a,V,n)=>ozet([m.p,m.l,m.t,V.MU?.[m.id],V.TO?.[m.id],a.k,a.guven,a.veri,a.md,n?[n.o,n.at]:0,2]);
export function karar(a,u,{lig,eski,not}){let g=a.guven;const c=[...u.c],ac=[...u.ac];
  if(a.fark!=null&&a.fark>12)c.push('modeller birbirinden uzak');if(lig){g-=8;ac.push('bu ligde geçmiş tahminlerimiz zayıf')}if(eski){g-=15;ac.push('veri 6 saatten eski')}if(not==='riskli'){g-=20;ac.push('haber araştırması uyardı')}
  g=Math.max(0,Math.min(100,Math.round(g-12*c.length)));return{g,c,ac,d:a.veri<35?'veri yetersiz':c.length>1||g<30?'güven düşük':c.length?'çelişki var':'uygun'}}
export function calistir({V,A,NOT={},once={M:{}},now=Date.now(),uz=UZMAN}){
  const MI=Object.fromEntries(maclar(V).map(m=>[m.id,m])),zayif=new Set((A.P?.uyari||[]).filter(x=>x.startsWith('lig ')).map(x=>x.slice(4).split(':')[0])),eski=now-new Date(V.at||now)>6*SAAT,M={},S={},say=k=>S[k]??={yeni:0,onbellek:0,hata:0,ms:0,son:null,gorev:''},H=[];
  for(const[id,a]of Object.entries(A.M||{}).slice(0,SINIR)){if(new Date(a.t)<=now||V.R?.[id])continue; // başlayan ve biten maçta görev kapanır
    const k=uz[a.s]?a.s:'diger',q=say(k),m=MI[id]||{id,s:a.s,p:a.k==='2'?[100-100*a.p,0,100*a.p]:[100*a.p,0,100-100*a.p],l:0,t:+new Date(a.t)},n=NOT[id]?.k===a.k&&now-NOT[id].at<48*SAAT?NOT[id]:null,v=surum(m,a,V,n)+(eski?'e':''),b=once.M?.[id];
    if(b?.v===v){M[id]=b;q.onbellek++;continue}const t0=performance.now();
    try{const u=uz[k][1](m,a,V),r=karar(a,u,{lig:zayif.has(a.lg),eski,not:n?.o});M[id]={v,at:now,s:a.s,...r,b:u.b};q.yeni++;q.gorev=id}catch(e){q.hata++;H.push([now,k,id,String(e.message||e).slice(0,120)]);if(b)M[id]=b}
    q.ms+=performance.now()-t0}
  return{M,S,H}}
export function gunluk(G,S,H,now,ek={}){const g=gunu(now),D=G.G??={},T=D[g]??={},K=G.S??={};for(const[k,q]of Object.entries({...S,...ek})){const x=T[k]??={calis:0,yeni:0,onbellek:0,hata:0,ms:0};x.calis++;x.yeni+=q.yeni||0;x.onbellek+=q.onbellek||0;x.hata+=q.hata||0;x.ms=Math.round(x.ms+(q.ms||0));
    // beklemede: çalıştı, yapılacak yeni iş yoktu
    K[k]={son:now,durum:q.hata?'hata':q.yeni?'tamamlandı':'beklemede',...(q.yeni?{is:now,gorev:q.gorev}:{is:K[k]?.is||null,gorev:K[k]?.gorev||''}),say:q.yeni||0}}
  for(const d of Object.keys(D).sort().slice(0,-30))delete D[d];G.H=[...H,...(G.H||[])].slice(0,30);G.at=now;return G}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const J=(f,d)=>{try{return existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d}catch(e){return d}},now=Date.now(),V=oku(),NOT=J('zincir-not.json',{}),A=J('analiz.json',{M:{},P:{}});
  const ek={};
  const r=calistir({V,A,NOT,once:J('ajan.json',{M:{}}),now}),G=J('ajan-gunluk.json',{});
  // haber ajanı: günlük görevin yazdığı notlar; canlı ajan: canliolc ölçümü. Kayıt yoksa satır da yok
  const nz=Object.entries(NOT).filter(([,n])=>n.at),yn=nz.filter(([,n])=>n.at>(G.at||now-24*SAAT)),sn=nz.sort((a,b)=>b[1].at-a[1].at)[0];if(yn.length)ek.haber={yeni:yn.length,gorev:sn[0]};
  const co=J('canli-ozet.json',null);if(co?.at&&+new Date(co.at)>(G.S?.canli?.son||0))ek.canli={yeni:co.n||0,gorev:'canlı tahmin ölçümü'};
  gunluk(G,r.S,r.H,now,ek);if(sn){G.S.haber={son:sn[1].at,is:sn[1].at,durum:'tamamlandı',gorev:sn[0],say:yn.length}}if(co?.at)G.S.canli={son:+new Date(co.at),is:+new Date(co.at),durum:'tamamlandı',gorev:'canlı tahmin ölçümü',say:co.n||0};
  const top=o=>Object.values(r.S).reduce((s,q)=>s+q[o],0),D={};for(const x of Object.values(r.M))D[x.d]=(D[x.d]||0)+1;
  G.S.koor={son:now,is:now,durum:r.H.length?'hata':top('yeni')?'tamamlandı':'beklemede',gorev:`${Object.keys(r.M).length} maç`,say:top('yeni')};G.D=D;
  writeFileSync('ajan.json','{"at":'+now+',"M":{\n'+Object.entries(r.M).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n');writeFileSync('ajan-gunluk.json',JSON.stringify(G)+'\n');
  console.log(`Ajanlar: ${Object.keys(r.M).length} maç, yeni ${top('yeni')}, önbellek ${top('onbellek')}, hata ${r.H.length} | ${JSON.stringify(D)}`)}
