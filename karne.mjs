// Haftalık karne ve arkadaş ligi listesi: node karne.mjs (ihtimal.mjs'ten sonra)
// V.HK: {"2026-12-21":{fut:[maç,bildi,beklenen]}} hafta pazartesi başlar (Türkiye saati); eski haftalar silinmez
// V.HF: arkadaş liginde o hafta herkesin tahmin ettiği 10 maç. bildir.json: bildirim gönderen servisin okuduğu küçük dosya
import {writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),J=JSON.stringify,GUN=864e5,now=Date.now(),TR=3*36e5,haf=t=>{const d=new Date(+t+TR),g=(d.getUTCDay()+6)%7;return new Date(+d-g*GUN).toISOString().slice(0,10)},S=Object.fromEntries(Object.entries(V.SP).flatMap(([k,v])=>v[1].map(l=>[l,k]))),r=([a,b])=>a>b?0:a===b?1:2;
V.HK??={};const yeni={};
for(const m of V.M){const s=V.R[m[0]];if(!s)continue;const h=(yeni[haf(new Date(m[4]))]??={}),z=h[S[m[1]]]??=[0,0,0],mx=Math.max(...m[5]);z[0]++;z[1]+=m[5].indexOf(mx)===r(s);z[2]=+(z[2]+mx/100).toFixed(3)}
// 45 gün geçince maçlar listeden düşer; o haftanın sayısı azalmasın diye büyük olan kalır
const top=h=>Object.values(h||{}).reduce((a,x)=>a+x[0],0);for(const[k,h]of Object.entries(yeni))if(top(h)>=top(V.HK[k]))V.HK[k]=h;
V.HK=Object.fromEntries(Object.entries(V.HK).sort((a,b)=>a[0]<b[0]?-1:1).slice(-60));
// haftanın 10 maçı: hafta başında bir kez seçilir, sonra değişmez. Önce futbol, sonra basketbol; aynı ligden en çok 4
V.HF??={};const sec=h=>{const a=+new Date(h+'T00:00Z')-TR,b=a+7*GUN,L=['tr','cl','en','es','it','de','fr','ue','el','nb'],yer=k=>V.T[k]?.[1]||20,w=V.M.filter(m=>{const t=+new Date(m[4]);return t>=Math.max(a,now+36e5)&&t<b&&!V.R[m[0]]}),n={},o=[];
  for(const m of w.map(m=>[(L.indexOf(m[1])+1||16)*1.5+(yer(m[2])+yer(m[3]))/2,m]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])){const l=m[1],sp=S[l];if((n[l]||0)>3||(n[sp]||0)>(sp==='fut'?8:2))continue;n[l]=(n[l]||0)+1;n[sp]=(n[sp]||0)+1;o.push(m);if(o.length===10)break}
  return o.sort((x,y)=>x[4]<y[4]?-1:1).map(m=>m[0])};
for(const h of[haf(now),haf(now+7*GUN)]){if(V.HF[h]||h!==haf(now)&&(+new Date(h+'T00:00Z')-TR-now)>2*GUN)continue;const l=sec(h);if(l.length>=5)V.HF[h]=l}
V.HF=Object.fromEntries(Object.entries(V.HF).sort((a,b)=>a[0]<b[0]?-1:1).slice(-6));
const sat=v=>Object.keys(v).length?'{\n'+Object.entries(v).map(([k,x])=>J(k)+':'+J(x)).join(',\n')+'\n}':'{}';
writeFileSync('veri.js','window.VERI={\n'+Object.entries(V).map(([k,v])=>J(k)+':'+(['T','G','R','CLS','UES'].includes(k)?sat(v):k==='M'?'[\n'+v.map(x=>J(x)).join(',\n')+'\n]':J(v))).join(',\n')+'\n};\n');
import {existsSync,readFileSync} from 'node:fs';
const SH=existsSync('saha.js')?JSON.parse(readFileSync('saha.js','utf8').replace(/^window\.SAHA=/,'').replace(/;\s*$/,'')).M:{},ids=new Set(Object.values(V.HF).flat()),tk={},YAY=JSON.parse(readFileSync('yayin.js','utf8').replace(/^[\s\S]*?window\.YAY=/,'').replace(/;\s*$/,''));
const M=V.M.filter(m=>{const t=+new Date(m[4]);return ids.has(m[0])||t>now-3*GUN&&t<now+4*GUN}).map(([id,lg,h,a,t,p])=>[id,lg,h,a,t,p.map(v=>Math.min(99,Math.round(v))),SH[id]?.e??0]);
for(const k in V.T)tk[k]=V.T[k][0];
const KRN=(l=>[l.length,l.filter(q=>q.k).length,l.filter(q=>q.x>=70).length,l.filter(q=>q.x>=70&&q.k).length])(V.M.filter(m=>V.R[m[0]]&&+new Date(m[4])>now-7*GUN).map(m=>{const x=Math.max(...m[5]);return{x,k:m[5].indexOf(x)===r(V.R[m[0]])}}));
writeFileSync('bildir.json',J({at:V.at,KRN,IY:(existsSync('kupon.json')?JSON.parse(readFileSync('kupon.json','utf8')).IY:null)||{},LG:V.LG,YB:Object.fromEntries(Object.entries(V.YB||{}).filter(([k])=>M.some(m=>m[1]===k)).map(([k,v])=>[k,v[0]])),Y:Object.fromEntries(Object.entries(YAY).map(([k,v])=>[k,v[0]])),HF:V.HF,
  // verisi az maçlar (tahminsiz) da bildirim alabilsin; SM: futbol dışı liglerin simgesi
  AZ:(V.AZ||[]).filter(m=>{const t=+new Date(m[4]);return t>now-864e5&&t<now+3*GUN}).map(([id,lg,h,a,t])=>[id,lg,h,a,t,null,SH[id]?.e??0]),AR:Object.fromEntries((V.AZ||[]).filter(m=>V.R[m[0]]&&+new Date(m[4])>now-864e5).map(m=>[m[0],V.R[m[0]]])),SM:Object.fromEntries(Object.entries(V.SP).flatMap(([k,v])=>k==='fut'?[]:v[1].map(l=>[l,{bas:'🏀',vol:'🏐',ame:'🏈',hok:'🏒',hen:'🤾',mma:'🥊',bey:'⚾',rug:'🏉',afl:'🏉'}[k]||'🏅']))),R:Object.fromEntries(M.filter(m=>V.R[m[0]]).map(m=>[m[0],V.R[m[0]]])),T:tk,M,
  // atak grafiği için servisin izleyeceği maçlar: SportScore numarası ve başlama saati
  SS:Object.entries(V.SS||{}).map(([i,n])=>{const m=[...V.M,...(V.AZ||[])].find(m=>m[0]===i);return m&&[n,+new Date(m[4]),i,(V.KUP||[]).includes(m[1])?1:0]}).filter(x=>x&&x[1]>Date.now()-4*36e5&&x[1]<Date.now()+3*864e5)}));
console.log('::notice::Karne: '+J(V.HK)+' | haftanın maçları '+J(Object.fromEntries(Object.entries(V.HF).map(([k,v])=>[k,v.length]))));
