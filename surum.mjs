// Büyük veri dosyalarının adresine içeriğinin özetini yazar (index.html, ?v=). Dosya değişmediyse telefon onu yeniden indirmez, değiştiyse hemen yenisini alır. veri.yml çalıştırır; elle: node surum.mjs. Yalnız denetim: node surum.mjs --bak
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';
export const DOSYA=['ist','tenis','ekmac','asmac','saha'];
export const yaz=(h,oku=f=>existsSync(f)?readFileSync(f):null)=>{for(const f of DOSYA){const b=oku(f+'.js');if(!b)continue;const v=createHash('sha256').update(b).digest('hex').slice(0,12);h=h.replace(new RegExp(`src="${f}\\.js(\\?v=[0-9a-f]*)?"`),`src="${f}.js?v=${v}"`)}return h};
if(process.argv[1]?.endsWith('surum.mjs')){const a=readFileSync('index.html','utf8'),b=yaz(a);if(process.argv.includes('--bak')){if(a!==b){console.log('index.html içindeki veri sürümleri eski: node surum.mjs çalıştır');process.exit(1)}}else if(a!==b)writeFileSync('index.html',b)}
