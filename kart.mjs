// Paylaşım resimleri: önümüzdeki 2 günün maçları için kart/<sayfa adı>.jpg (1200x630). WhatsApp, X ve Telegram maç linkinin altında bunu gösterir.
// site.mjs'ten önce çalışır. Yalnızca yeni ya da ihtimali 2 puandan çok değişen maç yeniden çizilir; küçük dünya liglerinde genel kart.jpg kalır.
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,readdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {oku,maclar} from './hesap.mjs';
import {EK,DK,SPO} from './ligler.mjs';
const V=oku(),now=Date.now(),GUN=864e5,E=process.env,F='kart/liste.json';mkdirSync('kart',{recursive:true});const SUR=4,K=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{}; // SUR: tasarım değişince artar, bütün resimler yeniden çizilir
export const slug=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/&/g,'ve').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const r3=p=>{const q=p.map(Math.floor),o=[0,1,2].sort((a,b)=>p[b]-q[b]-(p[a]-q[a]));let k=100-q[0]-q[1]-q[2];for(const i of o)if(k-->0)q[i]++;{const mx=q.indexOf(Math.max(...q));[0,1,2].forEach(i=>{if(i!==mx&&!q[i]&&p[i]>0){q[i]=1;q[mx]--}});if(q[mx]>99){q[mx]=99;q[mx?0:2]=1}}return q},tr=(t,o)=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',...o});
const Y=m=>`${slug(V.T[m.h][0])}-${slug(V.T[m.a][0])}-${new Date(m.t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})}`,H=maclar(V),L=[];
const kal=new Set(H.filter(m=>m.t>now-3*GUN).map(Y));for(const y in K)if(!kal.has(y))delete K[y];for(const f of readdirSync('kart'))if(f.endsWith('.jpg')&&!K[f.slice(0,-4)])rmSync('kart/'+f);
for(const m of H.filter(m=>m.t>now&&m.t<now+2*GUN&&(!DK.has(m.lg)&&!SPO[m.lg]||EK[m.lg]?.[2]==='🇹🇷')).sort((a,b)=>a.t-b.t)){const y=Y(m),p=r3(m.p),e=K[y];if(e&&e[2]===SUR&&e[1]===m.t&&e[0].every((v,i)=>Math.abs(v-p[i])<3)&&existsSync(`kart/${y}.jpg`))continue;
  L.push({y,t:m.t,p,id:m.id,h:m.h,a:m.a,lg:V.LG[m.lg],z:`${tr(m.t,{day:'numeric',month:'long',weekday:'long'})}, ${tr(m.t,{hour:'2-digit',minute:'2-digit'})}`,w2:m.s!=='fut'})}
L.splice(150);if(L.length){
const TUR={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
const S=createServer((q,s)=>{const y=decodeURIComponent(new URL(q.url,'http://x').pathname),f='.'+(y.endsWith('/')?y+'index.html':y);try{if(f.includes('..'))throw 0;const b=readFileSync(f);s.writeHead(200,{'content-type':TUR[f.split('.').pop()]||'application/octet-stream'});s.end(b)}catch(e){s.writeHead(404);s.end()}}).listen(0,'127.0.0.1');await new Promise(o=>S.once('listening',o));
const kok=`http://127.0.0.1:${S.address().port}/`,{chromium}=await import(E.PW||'playwright-core'),T=await chromium.launch(E.CHROME?{executablePath:E.CHROME}:{}),g=await T.newPage({viewport:{width:1200,height:630}});
// alttaki 100 piksel boş kalır: X, sayfa başlığını resmin altına yazar
// yalnızca kendi dosyalarımız yüklenir
await g.route('**/*',r=>r.request().url().startsWith(kok)?r.continue():r.abort());
await g.goto(kok);await g.waitForFunction(()=>window.MX?.shirt,null,{timeout:3e4});
await g.addStyleTag({content:`body>*:not(svg,#pk){display:none!important}#pk{position:fixed;inset:0;z-index:99;overflow:hidden;font-family:Archivo,sans-serif;color:#fff;background:radial-gradient(620px 520px at 8% 40%,var(--h1),transparent 72%),radial-gradient(620px 520px at 92% 40%,var(--a1),transparent 72%),#0b0e14}
#pk .u{position:absolute;top:24px;left:48px;right:48px;display:flex;justify-content:space-between;align-items:center;font-size:29px;font-weight:600;color:#dfe4ec}#pk .l{display:flex;align-items:center;gap:12px;font-size:36px;font-weight:800;letter-spacing:-.04em;color:#fff}#pk .l img{width:54px;height:54px}#pk .l b{color:#41d8ee}
#pk .t{position:absolute;top:80px;width:430px;text-align:center}#pk .t svg{width:196px;height:196px}#pk .t h2{margin:2px 0 0;font-size:44px;line-height:1.05;font-weight:800;letter-spacing:-.025em;height:92px;display:grid;place-items:center}
#pk .v{position:absolute;top:150px;left:430px;right:430px;text-align:center}#pk .v b{display:block;font-size:92px;font-weight:800;letter-spacing:-.03em;line-height:1}#pk .v span{font-size:27px;font-weight:600;color:#dfe4ec}
#pk .p{position:absolute;top:372px;width:430px;text-align:center;font-size:27px;font-weight:600;color:#dfe4ec}#pk .p b{display:block;font-size:88px;line-height:1;font-weight:800;letter-spacing:-.04em;color:#fff}#pk .p.o b{font-size:58px;line-height:88px}
#pk .c{position:absolute;left:48px;right:48px;top:510px;height:14px;display:flex;gap:7px}#pk .c i{border-radius:7px}
/* 2027 tasarımı: koyu lacivert zemin, mavi ışık, cam panel */
#pk{background:radial-gradient(560px 420px at 6% 40%,color-mix(in srgb,var(--h1) 55%,transparent),transparent),radial-gradient(560px 420px at 94% 40%,color-mix(in srgb,var(--a1) 55%,transparent),transparent),linear-gradient(160deg,#04153a,#010a20 55%,#000512)!important;box-shadow:inset 0 5px #00a8ff}#pk::before{content:"";position:absolute;left:24px;right:24px;top:92px;bottom:78px;border-radius:34px;background:linear-gradient(180deg,#0a2352b8,#040e26cc);box-shadow:inset 0 0 0 2px #1d6fe066}#pk>*{z-index:1}#pk .l b{color:#00a8ff!important}#pk .v span,#pk .p{color:#a9b9d4}#pk .v b{font-size:78px}#pk .c{height:16px}#pk .t{top:100px}#pk .t svg{width:176px;height:176px}`});
await g.evaluate(()=>{const e=document.createElement('div');e.id='pk';document.body.append(e);return Promise.all([400,600,800].map(w=>document.fonts.load(w+' 40px Archivo','Aşğı%5')))});
let n=0;for(const m of L)try{
  const ok=await g.evaluate(async m=>{const X=window.MX;if(!X.T[m.h]||!X.T[m.a])return 0;const q=X.esc,e=document.getElementById('pk'),[gn,st]=m.z.split(/, (?=\d\d:)/);e.style.cssText=X.duo({h:m.h,a:m.a});
    e.innerHTML=`<div class="u"><span class="l"><img src="top.webp" alt=""><span>Match<b>Xray</b></span></span><span>${q(m.lg)}</span></div>${[[m.h,'left:24px'],[m.a,'right:24px']].map(([k,s])=>`<div class="t" style="${s}">${X.shirt(k)}<h2>${q(X.T[k][0])}</h2></div>`).join('')}<div class="v"><b>${st.replace(':','.')}</b><span>${q(gn)}</span></div><div class="p" style="left:24px"><b>%${m.p[0]}</b>kazanır</div>${m.w2?'':`<div class="p o" style="left:385px"><b>%${m.p[1]}</b>beraberlik</div>`}<div class="p" style="right:24px"><b>%${m.p[2]}</b>kazanır</div><div class="c"><i style="flex:${m.p[0]};background:var(--hb)"></i>${m.w2?'':`<i style="flex:${m.p[1]};background:#ffffff70"></i>`}<i style="flex:${m.p[2]};background:var(--ab)"></i></div>`;
    for(const h of e.querySelectorAll('h2')){let b=44;while((h.scrollWidth>430||h.scrollHeight>96)&&b>24)h.style.fontSize=(b-=2)+'px'}await Promise.all([...e.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));return 1},m);
  if(!ok)continue;await g.screenshot({path:`kart/${m.y}.jpg`,type:'jpeg',quality:66});K[m.y]=[m.p,m.t,SUR];n++}catch(e){console.log('kart çizilemedi',m.y,e.message)}
await T.close();S.close();console.log(`::notice::Paylaşım resmi: ${n} yeni, toplam ${Object.keys(K).length}`)}
writeFileSync(F,'{\n'+Object.entries(K).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');process.exit(0);
