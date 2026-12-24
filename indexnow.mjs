// Yeni açılan sayfaları arama motorlarına (Bing, Yandex ve IndexNow kullananlar) haber verir. Anahtar gizli değildir, sitede durur.
import {readFileSync} from 'node:fs';import {execSync} from 'node:child_process';
const K='7c1f0a9e5b3d4286a1c4e87d90b2f365',S='https://matchxray.app/',al=x=>new Set([...x.matchAll(/<loc>([^<]+)/g)].map(m=>m[1]));
const yeni=al(readFileSync('sitemap.xml','utf8'));let eski=new Set;try{eski=al(execSync('git show HEAD~1:sitemap.xml',{maxBuffer:5e7}).toString())}catch(e){}
const u=[...yeni].filter(x=>!eski.has(x)||/\/(tahmin|maclar)\/(bugun|yarin)?\/?$/.test(x)).slice(0,9000);
if(!u.length){console.log('Yeni sayfa yok');process.exit()}
const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:'matchxray.app',key:K,keyLocation:S+K+'.txt',urlList:u})});
console.log(u.length,'sayfa bildirildi, yanıt',r.status);
