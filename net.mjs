// net.json: önümüzdeki 4 günün maçlarında tahminin gerekçesi (son maçlar, saha, aralarındaki maçlar, dinlenme, haber notu). Maç sayfası açılınca okunur. node net.mjs (takim.mjs ve ara.json'dan sonra)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {oku,maclar,tekSec} from './hesap.mjs';import {riskKur} from './risk.mjs';
const V=oku(),J=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},TKM=J('takim.json').S||{},NOT=J('zincir-not.json'),risk=riskKur(V,TKM,J('ara.json')),now=Date.now(),M={};
for(const m of maclar(V)){if(m.t<now-3*36e5||m.t>now+4*864e5||V.R[m.id])continue;const o=tekSec(m);if(!o)continue;const r=risk(m,o.k,o.p),n=NOT[m.id];if(!r.f.some(x=>x[1]>=4)&&!r.h&&!n)continue;M[m.id]=[o.k,r.f,r.h||0,r.din,...(n?[[n.o==='riskli'?1:0,n.n]]:[])]}
writeFileSync('net.json','{'+Object.entries(M).map(([i,x])=>JSON.stringify(i)+':'+JSON.stringify(x)).join(',\n')+'}\n');console.log('gerekçe',Object.keys(M).length,'maç');
