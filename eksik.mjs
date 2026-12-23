// Süper Lig sakat ve cezalıları: node eksik.mjs yeni.json
// yeni.json: {"at":"2026-12-24","k":"Kaynak adları","S":{"trGS":[["Ad Soyad","Sakat|Cezalı|Şüpheli","kısa not ya da boş"]]}}
// 18 takımın hepsi verilmeli (eksiği olmayan takım boş dizi). Liste eksik.js'e yazılır; sayfa 10 günden eski listeyi göstermez.
import {readFileSync,writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),Y=JSON.parse(readFileSync(process.argv[2],'utf8')),TR=Object.keys(V.T).filter(k=>k.startsWith('tr')),h=[],t=+new Date(Y.at+'T12:00Z');
if(!/^\d{4}-\d\d-\d\d$/.test(Y.at)||!(t<Date.now()+864e5)||t<Date.now()-10*864e5)h.push('tarih '+Y.at);
if(typeof Y.k!=='string'||!Y.k||Y.k.length>80)h.push('kaynak');
for(const k of TR)if(!Array.isArray(Y.S?.[k]))h.push('takım yok '+k);
for(const[k,l]of Object.entries(Y.S||{})){if(!TR.includes(k)){h.push('bilinmeyen takım '+k);continue}if(l.length>12)h.push('çok uzun '+k);if(new Set(l.map(x=>x[0])).size!==l.length)h.push('aynı ad iki kez '+k);
  for(const x of l)if(x.length!==3||typeof x[0]!=='string'||x[0].length<3||x[0].length>40||/[<>]/.test(x.join(''))||!['Sakat','Cezalı','Şüpheli'].includes(x[1])||typeof x[2]!=='string'||x[2].length>60)h.push(k+' '+JSON.stringify(x))}
if(h.length){console.error('Dosya değişmedi. Düzelt:\n'+h.join('\n'));process.exit(1)}
writeFileSync('eksik.js','window.EKSIK='+JSON.stringify({at:Y.at,k:Y.k,S:Y.S}).replace(/\],"tr/g,'],\n"tr')+';\n');console.log(`Süper Lig eksikleri: ${Object.values(Y.S).flat().length} oyuncu, ${Y.at}`);
