// Öbür kaynaklarda sonucu gelmeyen maçlar: kendi servisimizin bulduğu sonuçlar (api/canli.js) yeni.json'a eklenir. Kullanım: node canlison.mjs yeni.json
import {readFileSync,writeFileSync} from 'node:fs';import {oku} from './hesap.mjs';
const f=process.argv[2],Y=JSON.parse(readFileSync(f,'utf8')),V=oku(),j=await(await fetch('https://matchxray-api.ardarn26.workers.dev/canli',{signal:AbortSignal.timeout(6e4)})).json();Y.sonuc??={};let n=0;
for(const m of V.M){const q=j.m?.[m[0]];if(!q||q.e!==1||V.R[m[0]]||Y.sonuc[m[0]]||!q.s?.every(Number.isInteger))continue;/* 100: olağan süre. Futbolda uzatmaya giden maçın 90 dakika skoru ayrı */if(![100,110,120].includes(q.c))continue;const w=q.o?.length?q.o.slice(0,2).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]):q.s;Y.sonuc[m[0]]=q.c!==100&&q.k?w:q.s;n++;console.log(m[0],Y.sonuc[m[0]].join('-'))}
writeFileSync(f,JSON.stringify(Y));console.log(n+' sonuç servisten eklendi');
