// Tutan tahmini kart olarak X hesabında paylaşır. Kartı sitenin kendi çizimi üretir (index.html, hkKup).
// Dört anahtar GitHub Secrets'tan okunur: X_API_KEY, X_API_SECRET, X_TOKEN, X_TOKEN_SECRET. Yoksa hiçbir şey yapmaz.
// Yazıda site adresi geçmez: X, bağlantılı gönderiden 13 kat fazla ücret alır. Adres kartın üstünde ve profilde yazar.
// node xat.mjs [--dene klasör]  --dene: göndermez, kartı ve yazıyı klasöre bırakır
import {readFileSync,writeFileSync} from 'node:fs';
import {createHmac,randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
const DN=process.argv.indexOf('--dene'),DENE=DN>0?process.argv[DN+1]||'.':'',E=process.env,A=[E.X_API_KEY,E.X_API_SECRET,E.X_TOKEN,E.X_TOKEN_SECRET].map(x=>(x||'').trim());
const D='gonderilen.json',K=JSON.parse(readFileSync(D,'utf8')),BAS='2026-12-24'; // bu günden önceki tahminler elle paylaşıldı
const L=K.filter(x=>x.b==='t'&&!x.x&&(DENE||x.gun>=BAS&&Date.now()-x.at<5*864e5)).slice(0,3);
if(!L.length){console.log('X: paylaşılacak tutan tahmin yok');process.exit()}
if(process.argv.includes('--var')){console.log('var=1');process.exit()}
if(!DENE&&A.some(x=>!x)){console.log('X: anahtarlar girilmemiş, gönderilmedi');process.exit()}
const enc=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
export const imza=(m,u,a,z={})=>{const o={oauth_consumer_key:a[0],oauth_nonce:randomBytes(16).toString('hex'),oauth_signature_method:'HMAC-SHA1',oauth_timestamp:String(Math.floor(Date.now()/1e3)),oauth_token:a[2],oauth_version:'1.0',...z},p=Object.keys(o).sort().map(k=>enc(k)+'='+enc(o[k])).join('&');
  o.oauth_signature=createHmac('sha1',enc(a[1])+'&'+enc(a[3])).update([m,enc(u),enc(p)].join('&')).digest('base64');return'OAuth '+Object.keys(o).filter(k=>k.startsWith('oauth_')).sort().map(k=>`${enc(k)}="${enc(o[k])}"`).join(', ')};
const cagir=async(u,b,h={})=>{const r=await fetch(u,{method:'POST',headers:{authorization:imza('POST',u,A),...h},body:b,signal:AbortSignal.timeout(6e4)}),t=await r.text();if(!r.ok)throw Error(`X reddetti (${r.status}): ${t.slice(0,300)}`);return JSON.parse(t)};
// site yerelde açılır, kartı o çizer
const TUR={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
const S=createServer((q,s)=>{const y=decodeURIComponent(new URL(q.url,'http://x').pathname),f='.'+(y.endsWith('/')?y+'index.html':y);try{if(f.includes('..'))throw 0;const b=readFileSync(f);s.writeHead(200,{'content-type':TUR[f.split('.').pop()]||'application/octet-stream'});s.end(b)}catch(e){s.writeHead(404);s.end()}}).listen(0,'127.0.0.1');await new Promise(o=>S.once('listening',o));
const{chromium}=await import('playwright'),T=await chromium.launch(E.CHROME?{executablePath:E.CHROME}:{}),g=await T.newPage();let son=0;
try{await g.goto(`http://127.0.0.1:${S.address().port}/`);await g.waitForFunction(()=>window.MX?.kupKart,null,{timeout:3e4});await g.waitForTimeout(1500);
  for(const[i,x]of L.entries()){const o=await g.evaluate(async x=>{if(!x.l.every(o=>MX.M.some(m=>m.id===o.id)))return null;const{z,t}=await MX.kupKart({ad:x.ad,l:x.l,at:x.at}),b=new Uint8Array(await z.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return{t,b:btoa(s)}},x);
    if(!o||!/tuttu!/.test(o.t)){console.log('X: kart çizilmedi',x.ad);continue}
    const png=Buffer.from(o.b,'base64');if(DENE){writeFileSync(`${DENE}/x-kart-${i}.png`,png);console.log(o.t+'\n----');continue}
    const f=new FormData;f.append('media',new Blob([png],{type:'image/png'}),'kupon.png');f.append('media_category','tweet_image');
    const m=await cagir('https://api.x.com/2/media/upload',f),w=await cagir('https://api.x.com/2/tweets',JSON.stringify({text:o.t,media:{media_ids:[String(m.data?.id||m.media_id_string)]}}),{'content-type':'application/json'});
    x.x=String(w.data.id);writeFileSync(D,JSON.stringify(K,null,1)+'\n');console.log('::notice::X’te paylaşıldı:',x.ad,x.x)}
}catch(e){console.log('::error::'+e.message);son=1}
await T.close();S.close();process.exit(son);
