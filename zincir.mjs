// zincir.json: "1000'den 1 milyona" puan oyunu. Para yok, yalnızca puan. Tahminler sırayla yapılır: biri bitince sıradaki seçilir, gün içinde adım sınırı yoktur. Bir günde en çok iki deneme yanar; ikincisi de tutmazsa ertesi sabah (06.00) yeniden başlar. Tutunca puan tahminin karşılığıyla (1/ihtimal) çarpılır, tutmayınca zincir 1000'den yeniden başlar.
// Zincir uzadıkça daha yüksek ihtimalli tahmin seçilir (ilk adım %66 civarı, sonra adım adım %84'e kadar). Yazılan adım bir daha değişmez, tutmayanlar da silinmez. node zincir.mjs (kupon.mjs'ten sonra)
// Bir milyona ulaşma ihtimali seçimden bağımsız olarak yaklaşık binde birdir; sayfada açıkça yazar
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal,tuttu} from './hesap.mjs';
import {KABA,DK,SPO} from './ligler.mjs';
import {iyYol} from './iy.mjs';
const F='zincir.json',now=Date.now(),SAAT=36e5,V=oku(),D=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{T:[]},gun=t=>new Date(+t-3*SAAT).toISOString().slice(0,10),yeni=()=>D.T.push({b:now,p:1000,l:[]}),BAS=1000,HEDEF=1e6;
if(!D.T.length)yeni();let T=D.T.at(-1);
// --hizli: maç bittiyse sonuç hemen sorulur (günlük veri üç saatte bir gelir). Yalnız normal sürede biten maç kabul edilir; emin olunamazsa günlük veri beklenir
const HIZ=process.argv.includes('--hizli');if(HIZ){const a=T.l.at(-1),m=a&&!a.s&&V.M.find(m=>m[0]===a.id);if(m&&!V.R[a.id]&&now>+new Date(m[4])+95*6e4){const al=async(u,h={})=>{const r=await fetch(u,{headers:{'user-agent':'matchxray.app',...h},signal:AbortSignal.timeout(20000)});if(!r.ok)throw r.status;return r.json()},w={};let s=null;
  try{new Function('window',readFileSync('saha.js','utf8')+';'+readFileSync('ekmac.js','utf8'))(w);const ev=w.SAHA?.M?.[a.id]?.e,y=iyYol(V,m[1]),yol={nb:'basketball/nba',nf:'football/nfl',nh:'hockey/nhl'}[m[1]]||(y&&'soccer/'+y);
    if(ev&&yol){const g=new Date(m[4]).toLocaleDateString('sv-SE',{timeZone:'America/New_York'}).replace(/-/g,''),c=(await al(`https://site.api.espn.com/apis/site/v2/sports/${yol}/scoreboard?dates=${g}`)).events?.find(e=>String(e.id)===String(ev))?.competitions?.[0],t=c?.status?.type;if(t?.completed&&(t.name==='STATUS_FULL_TIME'||t.name==='STATUS_FINAL'))s=['home','away'].map(h=>+c.competitors.find(x=>x.homeAway===h).score)}
    else if(w.EKM?.S2?.[a.id]){const x=(await al(`https://sportscore.com/api/widget/match/?sport=basketball&slug=${encodeURIComponent(w.EKM.S2[a.id])}&src=matchxray.app`)).match;if(x?.status==='finished'&&Math.abs(new Date(x.time)-new Date(m[4]))<864e5)s=[+x.home_score,+x.away_score]}
    else{const x=(await al('https://matchxray-api.ardarn26.workers.dev/sonuc',{origin:'https://matchxray.app'})).l?.[a.id];if(x?.[4])s=[x[0],x[1]]}}catch(h){console.log('hızlı sonuç alınamadı: '+h)}
  if(s&&s.every(Number.isInteger)&&s[0]+s[1]>=0&&(a.sp!=='bas'||s[0]!==s[1]))V.R[a.id]=s}}
// bekleyen adımın sonucu
const a=T.l.at(-1);if(a&&!a.s){const r=V.R[a.id];if(r){a.r=r;a.s=tuttu(r,a.k)?'t':'y';if(a.s==='t'){T.p=Math.round(T.p/a.p);a.y=T.p;if(T.p>=HEDEF){T.s='t';yeni()}}else{T.s='y';yeni()}T=D.T.at(-1)}else if(now-a.t>4*24*SAAT||!V.M.some(m=>m[0]===a.id)&&a.t>now)T.l.pop()}
// yeni adım: bekleyen yoksa ve bugün iki deneme yanmadıysa
const bek=T.l.at(-1)&&!T.l.at(-1).s,yanan=D.T.filter(x=>x.s==='y'&&gun(x.l.at(-1).t)===gun(now)).length;
if(!bek&&yanan<2){const n=T.l.length,h=Math.min(.84,.66+.02*n),kul=new Set(D.T.flatMap(x=>x.l.map(o=>o.id))),L=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&!kul.has(m.id)&&m.t>now+40*6e4&&m.t<now+26*SAAT);
  const bil=m=>(V.PZ?.[m.id]?1:0)+(['tr','en','es','it','de','fr','cl','ue','nb','el','va','vb','nf','nl','pt','be'].includes(m.lg)?1:0),A=L.flatMap(m=>(m.s==='fut'?['0','2','d0','d2','o1','a3']:['0','2']).map(k=>({m,k,p:ihtimal(m,k)}))).filter(o=>o.p>=h-.015&&o.p<=h+.05)/* yakında başlayan önce; tanınan lig en çok 1,5 saat öne alınır, böylece zincir gün içinde çok adım ilerler */.sort((x,y)=>(x.m.t-bil(x.m)*45*6e4)-(y.m.t-bil(y.m)*45*6e4));
  const o=A[0];if(o)T.l.push({id:o.m.id,k:o.k,p:+o.p.toFixed(3),t:o.m.t,k0:now,h:V.T[o.m.h][0],a:V.T[o.m.a][0],lg:V.LG[o.m.lg],sp:o.m.s,x:T.p})}
D.T=D.T.slice(-60);writeFileSync(F,JSON.stringify(D)+'\n');console.log(`Zincir: ${D.T.length}. tur, ${D.T.at(-1).l.length} adım, ${D.T.at(-1).p} puan`);
