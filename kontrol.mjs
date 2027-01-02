// Yayından önce çalıştır: sayfadaki ve dosyalardaki kod bozuk mu? Bozuksa site hiç açılmaz. Kullanım: node kontrol.mjs
import {readFileSync,readdirSync} from 'node:fs';import {Script} from 'node:vm';let h=0;
const bak=(ad,kod)=>{try{new Script(kod,{filename:ad})}catch(e){h++;console.log('BOZUK',ad,e.message)}};
[...readFileSync('index.html','utf8').matchAll(/<script(?![^>]*(?:src=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].forEach((m,i)=>bak('index.html#'+i,m[1]));
for(const f of readdirSync('.').filter(f=>f.endsWith('.js')))bak(f,readFileSync(f,'utf8'));
// sunucu dosyaları modül olarak yüklenir: aynı adı iki kez kullanmak gibi hatalar yalnız böyle görünür
for(const f of readdirSync('api').filter(f=>f.endsWith('.js')))await import('./api/'+f).catch(e=>{h++;console.log('BOZUK api/'+f,e.message)});
{const{yaz}=await import("./surum.mjs"),a=readFileSync("index.html","utf8");if(yaz(a)!==a){h++;console.log("veri sürümleri eski: node surum.mjs çalıştır")}}
if(h){console.log(h,'bozuk dosya var, YAYINLAMA');process.exit(1)}console.log('kod sağlam');
