// CANLI TAHMİN ÖLÇÜMÜ. Yayındaki site gerçek bir tarayıcıda açılır, Canlı listesinde o an görünen xRay tahmini olduğu gibi kaydedilir.
// Seçim mantığı kopyalanmaz: tahmin sayfanın kendi window.CNTAH'ından alınır ve karttaki yazıyla aynıysa yazılır. Geriye dönük kayıt eklenmez.
// canli-kayit.json: [{i maç, s spor, lg lig, z zaman, d dakika, sk skor, o [[yazı, yüzde, piyasa, sonuç]], r son skor, iy ilk yarı}]  sonuç: 1 tuttu, 0 tutmadı, -1 sonuçsuz, null bekliyor
// canli-ozet.json: yüzde dilimine ve piyasaya göre beklenen ve gerçek tutma oranı. Çalıştıran: .github/workflows/canliolc.yml
import {existsSync,readFileSync,writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const say=x=>+String(x).replace(',','.');
// yazıyı piyasaya çevirir; tanınmayan ya da skordan sonuçlanamayan (korner, kart) piyasa null döner
export function coz(t,[ev,dep]){let q;
  if(q=/^Karşılıklı gol (VAR|YOK)$/.exec(t))return{k:'kg',u:q[1]==='VAR'};
  if(t==='Beraberlik')return{k:'sonuc',w:1};
  if(q=/^İlk yarı (\d+[.,]5) gol (üst|alt)/.exec(t))return{k:'iy',c:say(q[1]),u:q[2]==='üst'};
  if(q=/^(?:Maç toplam )?(\d+[.,]5) (?:gol|sayı) (üst|alt)[üı]?$/.exec(t))return{k:'toplam',c:say(q[1]),u:q[2]==='üst'};
  for(const[i,ad]of[[0,ev],[1,dep]].sort((a,b)=>b[1].length-a[1].length)){if(!t.startsWith(ad+' '))continue;const x=t.slice(ad.length+1);
    if(x==='kazanır')return{k:'sonuc',w:i*2};
    if(q=/^([-+−]\d+[.,]5)(?: set)? handikap$/.exec(x))return{k:'handikap',w:i,c:say(q[1].replace('−','-'))};
    if(q=/^(?:toplam )?(\d+[.,]5) (?:gol|sayı) (üst|alt)[üı]?$/.exec(x))return{k:'takim',w:i,c:say(q[1]),u:q[2]==='üst'}}
  return null}
export function tuttu(p,r,iy){if(!p||!r)return null;const[a,b]=r;
  if(p.k==='kg')return+((a>0&&b>0)===p.u);if(p.k==='sonuc')return+((a>b?0:a===b?1:2)===p.w);
  if(p.k==='toplam')return+((a+b>p.c)===p.u);if(p.k==='takim')return+((r[p.w]>p.c)===p.u);
  if(p.k==='handikap')return+(r[p.w]-r[1-p.w]+p.c>0);
  if(p.k==='iy')return iy?+((iy[0]+iy[1]>p.c)===p.u):null;return null}
const DL=[[.35,.5],[.5,.6],[.6,.7],[.7,.8],[.8,.9],[.9,1.01]],PA={sonuc:'Maç sonucu',toplam:'Toplam alt/üst',takim:'Takım toplamı',handikap:'Handikap',kg:'Karşılıklı gol',iy:'İlk yarı'};
export function ozet(K,at=new Date().toISOString()){const h=l=>{const n=l.length;return n?{n,tuttu:l.filter(o=>o[3]===1).length,beklenen:+(l.reduce((s,o)=>s+o[1],0)/n*100).toFixed(1),gercek:+(l.filter(o=>o[3]===1).length/n*100).toFixed(1)}:null},bit=o=>o&&(o[3]===0||o[3]===1),
    ana=K.map(k=>k.o[0]).filter(bit),alt=K.map(k=>k.o[1]).filter(bit),H=[...ana,...alt],sz=Object.fromEntries,G=(l,a)=>sz(l.map(([ad,f])=>[ad,h(H.filter(f))]).filter(x=>x[1]));
  return{at,n:ana.length,bekleyen:K.filter(k=>k.o.some(o=>o[3]==null)).length,sonucsuz:K.filter(k=>k.o[0][3]===-1).length,ana:h(ana),alternatif:h(alt),
    dilim:G(DL.map(([a,b])=>[Math.round(a*100)+'-'+Math.min(100,Math.round(b*100)),o=>o[1]>=a&&o[1]<b])),piyasa:G(Object.entries(PA).map(([k,ad])=>[ad,o=>o[2]===k]))}}
// biten maçları işaretler. S: {maç:{r:[ev,dep],iy}}, AD: {maç:[ev adı,dep adı]}. Beş günde sonucu bulunamayan sonuçsuz kalır
export function isle(K,S,now=Date.now()){let n=0;for(const k of K){if(k.o.every(o=>o[3]!=null))continue;const s=S[k.i];if(s?.iy&&!k.iy)k.iy=s.iy;if(s?.r)k.r=s.r;const son=now-k.z>5*864e5;
    for(const o of k.o){if(o[3]!=null)continue;const v=tuttu(coz(o[0],k.t),k.r,k.iy);if(v!=null){o[3]=v;n++}else if(son||k.r&&now-k.z>864e5||!coz(o[0],k.t))o[3]=-1}}return n}
async function calis(){
  const F='canli-kayit.json',O='canli-ozet.json',K=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):[],{chromium}=await import(process.env.PW||'playwright-core');
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),g=await(await b.newContext({viewport:{width:390,height:844},locale:'tr-TR',timezoneId:'Europe/Istanbul',serviceWorkers:'block'})).newPage();
  // ziyaret sayacına ve ölçüme karışmasın
  await g.route(/workers\.dev\/(say|livearchive)\b|googletagmanager|google-analytics/,r=>r.abort());
  await g.goto(process.env.ADRES||'https://matchxray.app/',{timeout:6e4});await g.waitForFunction('window.MX&&MX.MZ.length>50&&window.CNTAH',null,{timeout:4e4});await g.waitForTimeout(+process.env.BEKLE||5e4);
  const acik=K.filter(k=>k.o.some(o=>o[3]==null)).map(k=>k.i);
  const S=await g.evaluate(L=>Object.fromEntries(L.map(i=>{const c=MX.skor(i.id?i:{id:i}),r=MX.rz(i);return[i,{r:Array.isArray(r)&&r.length===2&&r.every(Number.isFinite)?r:null,iy:c?.iy||null}]})),acik);
  // Canlı listesi: yalnızca ekrandaki kartında tahmin yazan maçlar
  await g.evaluate(()=>document.querySelector('#nav [data-v=cn]').click());await g.waitForTimeout(2500);
  const Y=await g.evaluate(()=>{const o=[];for(const m of MX.MZ){if(!MX.lv(m))continue;const e=document.querySelector(`#tl .m[data-m="${CSS.escape(m.id)}"] .xr b`),L=MX.skor(m),q=e&&L&&window.CNTAH(m);if(!q||e.textContent.replace(/^xRay/,'').trim()!==q.t.trim()||Date.now()-(L.z||0)>18e4)continue;
    o.push({i:m.id,s:m.s,lg:m.lg,z:Date.now(),d:L.min==null?L.d:Math.round(L.min),sk:[...L.s],t:[MX.T[m.h][0],MX.T[m.a][0]],o:[q,q.alt].filter(Boolean).map(x=>[x.t,+x.p.toFixed(4)])})}return o});
  await b.close();const var_=new Set(K.map(k=>k.i));let y=0;
  for(const k of Y){if(var_.has(k.i))continue;k.o=k.o.map(([t,p])=>{const c=coz(t,k.t);if(!c&&!/korner|kart/.test(t))console.log('::warning::tanınmayan piyasa: '+t);return[t,p,c?.k||'diger',null]});K.push(k);y++}
  const n=isle(K,S),Z=K.slice(-8000);writeFileSync(F,'[\n'+Z.map(k=>JSON.stringify(k)).join(',\n')+'\n]\n');writeFileSync(O,JSON.stringify(ozet(Z),null,1)+'\n');
  console.log(`::notice::Canlı ölçüm: ${Y.length} canlı tahmin görüldü, ${y} yeni kayıt, ${n} tahmin sonuçlandı, toplam ${Z.length} maç`)}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await calis();
