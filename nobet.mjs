// MAÇ NÖBETÇİSİ (kullanıcı isteği, 31 Aralık 2026): saati geçtiği hâlde başlamayan ya da sonucu gelmeyen maçı kendisi bulur.
// Kaynağın o günkü kaydına bakar: maçın günü ya da saati değiştiyse düzeltir, bittiyse sonucunu yazar, ertelendiyse listeden çıkarır. Yüzde ve tahmin değişmez.
// Çıktı nobet.js (site) ve nobet.json (hesap.mjs oku, guncelle.mjs, saglik.py). zincir.yml içinde birkaç dakikada bir çalışır. Kaynak cevap vermezse hiçbir şey yazılmaz, uydurma sonuç yok.
import{readFileSync,writeFileSync,existsSync}from'node:fs';import{pathToFileURL}from'node:url';import{oku}from'./hesap.mjs';import{espnYol}from'./araclar/haber.mjs';
const DK=6e4,SA=36e5,GUN=24*SA,iso=t=>new Date(t).toISOString().slice(0,16)+'Z';
// tek maçın kararı. t: bizdeki saat, x: kaynağın kaydı, sabit: saati daha önce nöbetçi düzeltmişti. Dönen: {s: yeni saat} {r: sonuç, s?} {e: oynanmayacak} ya da null
export function bak(t,x,{now=Date.now(),sabit=false,sure=100}={}){if(!x)return null;const T=Date.parse(x.time),D=Math.abs(T-t)>=10*DK,yaz=String(x.status_text||'');if(!(T>0)||Math.abs(T-t)>10*GUN)return null;
  if(/postpon|cancel|abandon/i.test(yaz)||/postpon|cancel/i.test(x.status||''))return now>t-SA?{e:1}:null;
  /* saati bir gün geçmiş, kaynakta durumu bilinmeyen ve başlamamış maç: hafta ileri alınmış */if(x.status==='unknown'&&/not started/i.test(yaz))return now-t>GUN?{e:1}:null;
  if(x.status==='finished'){const r=[x.home_score,x.away_score];if(!/^(finished|ended|after over ?time)$/i.test(yaz)||!r.every(v=>/^\d+$/.test(String(v??'')))||T>now-sure*DK)return null;return{r:r.map(Number),...(D?{s:iso(T)}:{})}}
  if(x.status==='upcoming')return D&&T>now-5*DK&&(sabit||t<now-10*DK)?{s:iso(T)}:null;
  /* oynanıyor: bizde daha başlamamış görünüyorsa */return D&&t>now+10*DK&&T<=now?{s:iso(T)}:null}
// ESPN'den izlenen maçlar (NBA, NHL, NFL ve kaynağı ESPN olan futbol): yalnız kesin biten sonuç alınır
const EY={nh:'hockey/nhl',nf:'football/nfl',gl:'basketball/nba-development'},eyol=(V,l)=>EY[l]||espnYol(V,l);
export function espnSonuc(c,fut){const t=c?.status?.type;if(!t?.completed||t.name!==(fut?'STATUS_FULL_TIME':'STATUS_FINAL'))return null;const r=['home','away'].map(h=>String(c.competitors?.find(x=>x.homeAway===h)?.score??''));return r.every(v=>/^\d+$/.test(v))&&(fut||c.nfl||r[0]!==r[1])?r.map(Number):null}
// sonucu beklenen ya da birazdan başlayacak maç sayısı: sıfır değilse nöbet sürer (zincir.yml)
export const acik=(V,O,now=Date.now())=>V.M.filter(m=>{const t=Date.parse(O.s[m[0]]||m[4]);return t>now-24*SA&&t<now+20*DK&&!V.R[m[0]]&&!O.r[m[0]]&&!O.e[m[0]]}).length;
const no=u=>String(u||'').split('/').filter(Boolean).at(-1);
export async function nobet({V,E={},SAHA={},N={s:{},r:{},e:{}},now=Date.now(),cek=fetch}){const al=async u=>{const r=await cek('https://sportscore.com/api/'+u,{headers:{'user-agent':'matchxray.app'},signal:AbortSignal.timeout(3e4)});if(!r.ok)throw Error(r.status);return r.json()},gun=t=>new Date(t).toISOString().slice(0,10),
    spor=Object.fromEntries(Object.entries(V.SP).flatMap(([k,v])=>v[1].map(l=>[l,k]))),S={...V.SS,...E.SS,...E.SX},S2=E.S2||{},O={s:{...N.s},r:{...N.r},e:{...N.e}},M=[...V.M,...(V.AZ||[]),...(E.M||[])],R={...E.R,...V.R};
  for(const k of['s','r','e'])for(const id in O[k])if(!M.some(m=>m[0]===id)||k!=='e'&&V.R?.[id]&&Date.now()-Date.parse(M.find(m=>m[0]===id)[4])>2*GUN)delete O[k][id];
  const A=M.map(m=>({id:m[0],bas:spor[m[1]]==='bas'||E.SP?.bas?.includes(m[1]),t:Date.parse(O.s[m[0]]||m[4]),ss:S[m[0]],s2:S2[m[0]]})).filter(a=>!R[a.id]&&!O.r[a.id]&&(a.ss&&!a.bas||a.s2&&a.bas)&&(a.t<now-10*DK&&a.t>now-4*GUN||O.s[a.id]||O.e[a.id])),Z=M.filter(m=>{const t=Date.parse(O.s[m[0]]||m[4]);return SAHA[m[0]]?.e&&(!S[m[0]]||spor[m[1]]==='bas')&&!R[m[0]]&&!O.r[m[0]]&&!O.e[m[0]]&&t<now-90*DK&&t>now-4*GUN&&eyol(V,m[1])});if(!A.length&&!Z.length)return{O,A,Z,L:[],cevap:0};
  const F=new Map,B=new Map;let cevap=0;const g=[-1,0,1,2].map(i=>gun(now+i*GUN));
  if(A.some(a=>!a.bas))for(const d of g)try{const j=await al(`v1/fixtures/?sport=football&date=${d}&limit=500`);cevap++;for(const x of j.matches||[])F.set(no(x.url),x)}catch(e){console.log('futbol '+d+' alınamadı: '+e.message)}
  if(A.some(a=>a.bas))for(const d of g)try{const j=await al(`v1/fixtures/?sport=basketball&date=${d}&limit=500`);cevap++;for(const x of j.matches||[]){const k=no(x.url);B.has(k)||B.set(k,[]);B.get(k).push(x)}}catch(e){console.log('basketbol '+d+' alınamadı: '+e.message)}
  let tek=0;const L=[];for(const a of A){let x;if(a.bas){const q=(B.get(a.s2)||[]).filter(y=>Math.abs(Date.parse(y.time)-a.t)<40*SA);x=q.length===1?q[0]:q.find(y=>Math.abs(Date.parse(y.time)-a.t)<10*DK)}else x=F.get(a.ss);
    if(!x&&!a.bas&&tek<20&&a.t<now-2*SA)try{tek++;x=(await al(`widget/match/?sport=football&id=${a.ss}&src=matchxray.app`)).match;cevap++}catch(e){}
    const k=bak(a.t,x,{now,sabit:!!O.s[a.id],sure:a.bas?90:100});if(!k)continue;L.push([a.id,k]);if(k.s)O.s[a.id]=k.s;if(k.r)O.r[a.id]=k.r;if(k.e)O.e[a.id]=1;else delete O.e[a.id]}
  const G=new Map;for(const m of Z){if(O.r[m[0]]||O.e[m[0]])continue;const y=eyol(V,m[1]),d=new Date(m[4]).toLocaleDateString('sv-SE',{timeZone:'America/New_York'}).replace(/-/g,''),u=`https://site.api.espn.com/apis/site/v2/sports/${y}/scoreboard?dates=${d}&limit=400`;try{if(!G.has(u)){G.set(u,null);const r=await cek(u,{signal:AbortSignal.timeout(3e4)});if(!r.ok)throw Error(r.status);G.set(u,(await r.json()).events||[]);cevap++}
    const c=G.get(u)?.find(e=>String(e.id)===String(SAHA[m[0]].e))?.competitions?.[0],k=espnSonuc(c&&{...c,nfl:m[1]==='nf'},y.startsWith('soccer/'));if(k){O.r[m[0]]=k;L.push([m[0],{r:k}])}}catch(e){console.log('ESPN '+m[0]+' alınamadı: '+e.message)}}
  return{O,A,Z,L,cevap}}
// 4 saatten eski, sonucu hâlâ olmayan maçlar: saglik.py okur, günlük kontrol görevi bakar
export const takili=(V,O,now=Date.now(),E={})=>V.M.filter(m=>{const t=Date.parse(O.s[m[0]]||m[4]);return t<now-4*SA&&t>now-3*GUN&&!V.R[m[0]]&&!O.r[m[0]]&&!O.e[m[0]]&&!V.IP?.[m[0]]}).map(m=>[m[0],O.s[m[0]]||m[4],/* sonucu sorulabilecek kaynağı var mı */V.SS?.[m[0]]||E.S2?.[m[0]]||E.SX?.[m[0]]?1:0]);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const V=oku('veri.js',1),w={};try{new Function('window',readFileSync('ekmac.js','utf8'))(w)}catch{}const sh={};try{new Function('window',readFileSync('saha.js','utf8'))(sh)}catch{}const f='nobet.json',N=existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{};
  const{O,A,Z,L,cevap}=await nobet({V,E:w.EKM||{},SAHA:sh.SAHA?.M||{},N:{s:N.s||{},r:N.r||{},e:N.e||{}}});console.log(`nöbetçi: ${A.length+Z.length} maça bakıldı, ${L.length} değişiklik`);for(const x of L)console.log(' ',x[0],JSON.stringify(x[1]));console.log('ACIK '+acik(V,O));
  if(A.length+Z.length&&!cevap){console.log('::warning::nöbetçi kaynağa ulaşamadı, hiçbir şey değişmedi');process.exit(0)}
  const b=takili(V,O,Date.now(),w.EKM||{}),y={s:O.s,r:O.r,e:O.e,b};if(b.length)console.log('::warning::sonucu gelmeyen maç: '+b.map(x=>x[0]).join(', '));if(JSON.stringify(y)!==JSON.stringify({s:N.s,r:N.r,e:N.e,b:N.b})){writeFileSync(f,JSON.stringify(y)+'\n');writeFileSync('nobet.js','window.NOB='+JSON.stringify({s:O.s,r:O.r,e:O.e})+';\n')}}
