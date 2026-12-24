// Yaklaşan 8 günün maçları için piyasanın beklediği ihtimal. Yalnızca hesaba katılır; oran olarak hiçbir yerde gösterilmez.
import {readFileSync,writeFileSync} from 'node:fs';
const f=process.argv[2],Y=JSON.parse(readFileSync(f,'utf8')),am=v=>v>0?100/(v+100):-v/(100-v);
const W=(Y.mac||[]).filter(m=>m.yol&&+new Date(m.t)<Date.now()+8*864e5);let n=0;
for(let i=0;i<W.length;i+=8)await Promise.all(W.slice(i,i+8).map(async m=>{try{const[s,l]=m.yol.split('/'),r=await fetch(`https://sports.core.api.espn.com/v2/sports/${s}/leagues/${l}/events/${m.e}/competitions/${m.e}/odds`,{signal:AbortSignal.timeout(15000)});if(!r.ok)return;const iki=s!=='soccer';
  for(const x of(await r.json()).items||[]){if(!/draft|espn/i.test(x.provider?.name||'')||/live/i.test(x.provider.name))continue;const q=[x.homeTeamOdds?.moneyLine,iki?null:x.drawOdds?.moneyLine,x.awayTeamOdds?.moneyLine];if(q[0]==null||q[2]==null||!iki&&q[1]==null)continue;
    const p=q.map(v=>v==null?0:am(v)),t=p[0]+p[1]+p[2];if(!(t>=1&&t<1.25))continue;m.o=p.map(v=>+(v/t).toFixed(4));
    if(x.overUnder&&x.overOdds&&x.underOdds){const a=am(x.overOdds),b=am(x.underOdds);m.ou=[x.overUnder,+(a/(a+b)).toFixed(4)]}n++;break}}catch(e){}}));
writeFileSync(f,JSON.stringify(Y));console.log(`::notice::Piyasa beklentisi: ${W.length} maçın ${n} tanesinde var`);
