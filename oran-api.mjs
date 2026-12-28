// Gerçek bookmaker oranları: The Odds API ana kaynak, GOAL API futbol yedek kaynağı.
// Anahtarlar yalnızca GitHub Actions Secrets'tan okunur; tarayıcıya veya veri.js'e yazılmaz.
import {readFileSync,writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const file=process.argv[2],Y=JSON.parse(readFileSync(file,'utf8')),V=oku(),now=Date.now(),H=3600000;
const oddsKey=(process.env.ODDS_API_KEY||process.env.THE_ODDS_API_KEY||'').trim();
const goalKey=(process.env.GOAL_API_KEY||'').trim();
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
const close=(a,b)=>{a=clean(a);b=clean(b);return !!a&&!!b&&(a===b||a.includes(b)||b.includes(a))};
const team=k=>V.T?.[k]?.[0]||Y.takim?.[k]?.ad||'';
const local=(Y.mac||[]).filter(m=>m.h&&m.a&&m.t&&Math.abs(+new Date(m.t)-now)<24*H&&!V.R?.[m.e]);
const sports={en:'soccer_epl',es:'soccer_spain_la_liga',it:'soccer_italy_serie_a',de:'soccer_germany_bundesliga',fr:'soccer_france_ligue_one',tr:'soccer_turkey_super_league',nl:'soccer_netherlands_eredivisie',pt:'soccer_portugal_primeira_liga',cl:'soccer_uefa_champs_league',ue:'soccer_uefa_europa_league',nb:'basketball_nba',el:'basketball_euroleague',nf:'americanfootball_nfl',nh:'icehockey_nhl'};
const status={oddsApi:'not_configured',goalApi:'not_configured',mapped:0,markets:0};
function parseOdds(event,match){
 const books=event.bookmakers||[],all=[];for(const b of books)for(const mk of b.markets||[])all.push({bookmaker:b.title||b.key,market:mk.key,updatedAt:b.last_update||mk.last_update||null,outcomes:mk.outcomes||[]});
 const h2h=all.filter(x=>x.market==='h2h'),names=[team(match.h),team(match.a)],best=[null,null,null];
 for(const b of h2h)for(const o of b.outcomes||[]){const nm=clean(o.name);let ix=close(nm,names[0])?0:close(nm,names[1])?2:/^draw$|^tie$|beraberlik/.test(nm)?1:-1;if(ix>=0&&Number.isFinite(+o.price)&&(+o.price>1)&&(!best[ix]||+o.price>best[ix].price))best[ix]={price:+o.price,bookmaker:b.bookmaker}}
 const totals=all.filter(x=>x.market==='totals'),totalLines={};for(const b of totals)for(const o of b.outcomes||[]){const p=+o.point;if(!Number.isFinite(p)||!Number.isFinite(+o.price))continue;const k=String(p);(totalLines[k]??={line:p});if(/^over$/i.test(o.name))totalLines[k].over=+o.price;if(/^under$/i.test(o.name))totalLines[k].under=+o.price}
 const total=Object.values(totalLines).filter(x=>x.over&&x.under).sort((a,b)=>Math.abs(a.line-2.5)-Math.abs(b.line-2.5))[0]||null;
 if(!best.some(Boolean)&&!total)return null;
 const updatedAt=books.map(b=>Date.parse(b.last_update||'')).filter(Number.isFinite).sort((a,b)=>b-a)[0]||Date.now();
 return {provider:'The Odds API',updatedAt,moneyline:best[0]&&best[2]?best.map(x=>x?.price??null):undefined,total:total||undefined,bookmakers:[...new Set(all.map(x=>x.bookmaker))].slice(0,12),sources:all.slice(0,40)};
}
if(oddsKey){
 const candidates=local.filter(m=>sports[m.lg]).sort((a,b)=>Math.abs(+new Date(a.t)-now)-Math.abs(+new Date(b.t)-now));
 // Ücretsiz kotayı korumak için her veri yenilemesinde tek spor/lig anahtarı sorgulanır; aktif anahtarlar 3 saatlik dilimlerle döndürülür.
 const groups=[...new Set(candidates.map(m=>sports[m.lg]))].sort(),slot=groups.length?Math.floor(now/(3*H))%groups.length:0,sport=groups[slot],chosen=candidates.find(m=>sports[m.lg]===sport);
 if(!sport)status.oddsApi='no_matching_fixture_in_24h';
 else try{
  // The Odds API v4 anahtarı query parametresiyle ister. URL hiçbir zaman loglanmaz.
  const url=new URL('https://api.the-odds-api.com/v4/sports/'+encodeURIComponent(sport)+'/odds/');
  url.search=new URLSearchParams({apiKey:oddsKey,regions:'eu',markets:'h2h,totals',oddsFormat:'decimal'}).toString();
  const r=await fetch(url,{signal:AbortSignal.timeout(20000)}),remaining=r.headers.get('x-requests-remaining');
  if(!r.ok){status.oddsApi='http_'+r.status;console.log('::warning::The Odds API HTTP '+r.status+'; remaining='+remaining)}
  else{
   const rows=await r.json();const used=new Set();
   // Tek API çağrısının döndürdüğü bütün etkinlikler yerel fikstürle eşleştirilir.
   // Böylece aynı kota ile tek maç yerine aynı ligdeki tüm maçların oranı alınır.
   for(const e of rows||[]){
    const match=candidates.filter(m=>sports[m.lg]===sport&&!used.has(m.id))
     .map(m=>({m,d:Math.abs(+new Date(e.commence_time)-+new Date(m.t))}))
     .filter(x=>x.d<18*H&&close(e.home_team,team(x.m.h))&&close(e.away_team,team(x.m.a)))
     .sort((a,b)=>a.d-b.d)[0]?.m;
    if(!match)continue;
    const q=parseOdds(e,match);
    if(q){match.oo={...(match.oo||{}),...q};used.add(match.id);status.mapped++;status.markets+=(q.moneyline?1:0)+(q.total?1:0);}
   }
   status.oddsApi='http_'+r.status+'; remaining='+remaining+'; events='+rows.length+'; mapped='+status.mapped;
  }
 }catch(e){status.oddsApi='request_failed_'+(e.name||'error')}
}else status.oddsApi='missing_secret';
if(goalKey){
 try{
  const date=new Date(now).toISOString().slice(0,10),r=await fetch('https://api.goal-api.com/v1/fixtures/date/'+date+'?limit=100',{headers:{Accept:'application/json',Authorization:'Bearer '+goalKey},signal:AbortSignal.timeout(15000)});
  const j=await r.json().catch(()=>null),rows=Array.isArray(j?.data)?j.data:Array.isArray(j?.data?.fixtures)?j.data.fixtures:[];
  status.goalApi='fixtures_http_'+r.status+'; fixtures='+rows.length+'; odds=not_tested';
  // GOAL API odds endpoint is plan-gated. Test only one fixture; never expose response bodies or the API key.
  const sample=rows.find(x=>x?.id||x?.fixture?.id);
  if(r.ok&&sample){const id=sample.id??sample.fixture.id,or=await fetch('https://api.goal-api.com/v1/fixtures/'+encodeURIComponent(id)+'/odds',{headers:{Accept:'application/json',Authorization:'Bearer '+goalKey},signal:AbortSignal.timeout(15000)});const oj=await or.json().catch(()=>null);const data=oj?.data;const count=Array.isArray(data)?data.length:data&&typeof data==='object'?Object.keys(data).length:0;status.goalApi='fixtures_http_'+r.status+'; fixtures='+rows.length+'; odds_http_'+or.status+'; odds_records='+count+(or.status===403||or.status===402?'; paid_plan_required':'');}
 }catch(e){status.goalApi='request_failed_'+(e.name||'error')}
}else status.goalApi='missing_secret';
writeFileSync(file,JSON.stringify(Y));
writeFileSync('oran-api-durum.json',JSON.stringify({checkedAt:new Date().toISOString(),...status},null,2));
console.log('::notice::Gerçek oran kaynak kontrolü: '+JSON.stringify(status));
