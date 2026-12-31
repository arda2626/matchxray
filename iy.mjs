// Biten ilk yarı kuponlarının ilk yarı skoru: kupon.json'daki IY bölümüne yazılır. {"IY":{"maç kimliği":[ev,dep]}}
// node iy.mjs (kupon.mjs'ten sonra, karne.mjs'ten önce). Kaynak: ESPN'in gol dakikaları, yoksa SportScore
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {oku} from './hesap.mjs';
const ANA={tr:'tur.1',en:'eng.1',es:'esp.1',it:'ita.1',de:'ger.1',fr:'fra.1',nl:'ned.1',pt:'por.1',ch:'eng.2',cl:'uefa.champions',ue:'uefa.europa',be:'bel.1',sc:'sco.1',gr:'gre.1',sa:'ksa.1'};
export const iyYol=(V,l)=>(ANA[l]||(V.SP.fut[1].includes(l)&&V.YB?.[l]?.[0])||'').replace(/^soccer\//,'');/* bazı liglerin yolu kaynakta 'soccer/' ile gelir */
export const kupYaz=E=>{const S=new Set(Object.values(E.G).flat().flatMap(x=>x.l.map(o=>o.id))),iy=Object.fromEntries(Object.entries(E.IY||{}).filter(([k])=>S.has(k)));writeFileSync('kupon.json','{"G":{\n'+Object.keys(E.G).sort().map(g=>JSON.stringify(g)+':'+JSON.stringify(E.G[g])).join(',\n')+'\n},"IY":'+JSON.stringify(iy)+',"SYS":'+JSON.stringify(E.SYS||{})+',"TIER_VERSION":'+(Number(E.TIER_VERSION)||0)+(E.OPT?',"OPT":'+JSON.stringify(E.OPT):'')+'}\n')};
export async function iyBul(V,m,ev){const al=async u=>{const r=await fetch(u,{headers:{'user-agent':'matchxray.app'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw r.status;return r.json()},R=V.R[m[0]],y=iyYol(V,m[1]);
  if(y&&ev)try{const g=new Date(m[4]).toLocaleDateString('sv-SE',{timeZone:'America/New_York'}).replace(/-/g,''),j=await al(`https://site.api.espn.com/apis/site/v2/sports/soccer/${y}/scoreboard?dates=${g}`),c=j.events?.find(e=>String(e.id)===String(ev))?.competitions?.[0];
    if(c){const l=['home','away'].map(h=>{const t=c.competitors.find(x=>x.homeAway===h);return(c.details||[]).filter(d=>d.scoringPlay&&!d.shootout&&String(d.team?.id)===String(t.team.id))});if(l.every((x,i)=>x.length===R[i]))return l.map(x=>x.filter(d=>parseInt(d.clock?.displayValue)<=45).length)}}catch(e){}
  const s=V.SS?.[m[0]];if(s)try{const x=(await al(`https://sportscore.com/api/widget/match/?sport=football&id=${s}&src=matchxray.app`)).match;if(x?.status==='finished'&&x.home_ht_score!=null&&x.away_ht_score!=null)return[+x.home_ht_score,+x.away_ht_score]}catch(e){}
  return null}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const V=oku(),E=JSON.parse(readFileSync('kupon.json','utf8')),SH=existsSync('saha.js')?JSON.parse(readFileSync('saha.js','utf8').replace(/^window\.SAHA=/,'').replace(/;\s*$/,'')).M:{};E.IY??={};let n=0,b=0;
  for(const id of new Set(Object.values(E.G).flat().flatMap(x=>x.l.filter(o=>/^i[0-3]$/.test(o.k)).map(o=>o.id)))){const m=V.M.find(m=>m[0]===id);if(!m||!V.R[id]||E.IY[id])continue;b++;const r=await iyBul(V,m,SH[id]?.e);if(r&&r[0]<=V.R[id][0]&&r[1]<=V.R[id][1]){E.IY[id]=r;n++}}
  kupYaz(E);console.log(`ilk yarı skoru: ${n}/${b}`)}
