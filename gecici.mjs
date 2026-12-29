const al=async u=>{try{const r=await fetch(u,{signal:AbortSignal.timeout(15000)});return r.ok?await r.json():{hata:r.status}}catch(e){return{hata:String(e)}}};
{const r=await fetch('https://sports.core.api.espn.com/v2/sports/soccer/leagues/eng.2/events/401879666/competitions/401879666/odds',{headers:{origin:'https://matchxray.app'}});console.log('cors',r.status,r.headers.get('access-control-allow-origin'),r.headers.get('cache-control'))}
const L=['eng.1','eng.2','eng.3','eng.4','por.1'],son={},bit=+new Date('2026-12-29T20:22:00Z');let gol=0;const bekle={};
while(Date.now()<bit&&gol<5){const w=[];for(const l of L){const j=await al(`https://site.api.espn.com/apis/site/v2/sports/soccer/${l}/scoreboard`);for(const e of(j.events||[]).filter(e=>e.status?.type?.state==='in').slice(0,4))w.push([l,e])}
 for(const[l,e]of w){const c=e.competitions[0],s=['home','away'].map(h=>c.competitors.find(x=>x.homeAway===h).score).join('-'),o=await al(`https://sports.core.api.espn.com/v2/sports/soccer/leagues/${l}/events/${e.id}/competitions/${e.id}/odds`),x=(o.items||[]).find(x=>/live/i.test(x.provider?.name)),k=x?[x.overUnder,x.overOdds,x.underOdds,x.spread,x.homeTeamOdds?.spreadOdds,x.awayTeamOdds?.spreadOdds,x.homeTeamOdds?.moneyLine,x.drawOdds?.moneyLine,x.awayTeamOdds?.moneyLine].join(' '):'yok',p=son[e.id];
  if(p?.s!==s||p?.k!==k)console.log(new Date().toISOString().slice(11,19),l,e.id,e.status.displayClock,s,'|',k);
  if(p&&p.s!==s)bekle[e.id]=p.k;if(bekle[e.id]&&bekle[e.id]!==k){console.log('   GOLDEN SONRA ÇİZGİ DEĞİŞTİ',e.id);gol++;delete bekle[e.id]}son[e.id]={s,k}}
 await new Promise(z=>setTimeout(z,120000))}
console.log('BİTTİ gol sonrası değişen',gol,'değişmeyen',JSON.stringify(bekle));
