// Yeni açılan sayfaları arama motorlarına (Bing, Yandex ve IndexNow kullananlar) haber verir. Anahtar gizli değildir, sitede durur.
import {readFileSync} from 'node:fs';import {execSync} from 'node:child_process';
const K='7c1f0a9e5b3d4286a1c4e87d90b2f365',S='https://matchxray.app/',al=x=>new Set([...x.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+))?/g)].map(m=>m[1]+' '+(m[2]||'')));
const yeni=al(readFileSync('sitemap.xml','utf8')+readFileSync('sitemap-diller.xml','utf8'));let eski=new Set;try{eski=al(execSync('git show HEAD~1:sitemap.xml HEAD~1:sitemap-diller.xml',{maxBuffer:5e7}).toString())}catch(e){}
// yeni açılan ya da metni değişen sayfalar
const u=[...new Set([...yeni].filter(x=>!eski.has(x)||/\/(tahmin|maclar)\/(bugun|yarin)?\/?$/.test(x.split(' ')[0])).map(x=>x.split(' ')[0]))].slice(0,9000);
if(!u.length){console.log('Yeni sayfa yok');process.exit()}
const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:'matchxray.app',key:K,keyLocation:S+K+'.txt',urlList:u})});
console.log(u.length,'sayfa bildirildi, yanıt',r.status);
