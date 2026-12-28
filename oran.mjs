// Yaklaşan 8 günün maçları için ESPN piyasa olasılığı ve ham ondalık fiyatları alınır.
import {readFileSync,writeFileSync} from 'node:fs';
const f=process.argv[2],Y=JSON.parse(readFileSync(f,'utf8')),am=v=>v>0?100/(v+100):-v/(100-v),decimal=v=>v==null?null:v>0?1+v/100:1+100/Math.abs(v);
const W=(Y.mac||[]).filter(m=>m.yol&&+new Date(m.t)<Date.now()+8*864e5);let n=0;
for(let i=0;i<W.length;i+=8)await Promise.all(W.slice(i,i+8).map(async m=>{try{const[s,l]=m.yol.split('/'),r=await fetch(`https://sports.core.api.espn.com/v2/sports/${s}/leagues/${l}/events/${m.e}/competitions/${m.e}/odds`,{signal:AbortSignal.timeout(15000)});if(!r.ok)return;const iki=s!=='soccer';
  for(const x of(await r.json()).items||[]){if(!/draft|espn/i.test(x.provider?.name||'')||/live/i.test(x.provider.name))continue;const q=[x.homeTeamOdds?.moneyLine,iki?null:x.drawOdds?.moneyLine,x.awayTeamOdds?.moneyLine],hasMoneyline=q[0]!=null&&q[2]!=null&&(iki||q[1]!=null);
    // Ham fiyatlar 1X2 bulunmasa bile saklanır; m.o yalnızca tam para çizgisinden hesaplanır.
    m.oo={...(m.oo||{}),provider:x.provider?.name||'ESPN',updatedAt:Date.now(),...(q.some(v=>v!=null)?{moneyline:q.map(decimal)}:{})};
    // ESPN bazı basketbol ve Amerikan futbolu maçlarında handikap fiyatı da döndürür.
    const spread=Number(x.spread??x.pointSpread??x.homeTeamOdds?.spread),evSpread=decimal(x.homeTeamOdds?.spreadOdds),depSpread=decimal(x.awayTeamOdds?.spreadOdds);
    if(Number.isFinite(spread)&&evSpread!=null&&depSpread!=null)m.oo.spread={line:spread,home:evSpread,away:depSpread};
    if(x.overUnder!=null&&x.overOdds!=null&&x.underOdds!=null)m.oo.total={line:+x.overUnder,over:decimal(x.overOdds),under:decimal(x.underOdds)};
    if(!m.oo.moneyline&&!m.oo.spread&&!m.oo.total)continue;
    if(!hasMoneyline)continue;
    const p=q.map(v=>v==null?0:am(v)),t=p[0]+p[1]+p[2];if(!(t>=1&&t<1.25))continue;
    // piyasa payı favoride daha azdır: üs düzeltmesi geçmiş maçlarda düz bölmeden daha isabetli çıktı
    let a0=1,b0=1.6,k=1;for(let j=0;j<30;j++){k=(a0+b0)/2;p.reduce((s,v)=>s+(v?v**k:0),0)>1?a0=k:b0=k}m.o=p.map(v=>v?+(v**k).toFixed(4):0);
    if(x.overUnder&&x.overOdds&&x.underOdds){const a=am(x.overOdds),b=am(x.underOdds);m.ou=[x.overUnder,+(a/(a+b)).toFixed(4)]}n++;break}}catch(e){}}));
writeFileSync(f,JSON.stringify(Y));console.log(`::notice::Piyasa beklentisi: ${W.length} maçın ${n} tanesinde var`);
