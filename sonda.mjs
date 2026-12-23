const L='tur.1 tur.2 tur.cup ned.1 por.1 bel.1 sco.1 eng.2 eng.fa eng.league_cup esp.1 esp.2 esp.copa_del_rey esp.super_cup ita.2 ita.coppa_italia ita.super_cup ger.2 ger.dfb_pokal fra.2 fra.coupe_de_france fra.super_cup uefa.europa uefa.europa.conf ksa.1 gre.1 mex.1 por.taca.portugal ned.cup'.split(' ');
const d=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10).replace(/-/g,'');
for(const l of L){const M=new Map();let bad=0,st='';const D=[...Array(36)].map((_,i)=>d(i));
 for(let i=0;i<D.length;i+=9)await Promise.all(D.slice(i,i+9).map(async g=>{try{const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${l}/scoreboard?dates=${g}`);if(!r.ok){bad++;st=r.status+(await r.text()).slice(0,60);return}for(const e of(await r.json()).events||[])M.set(e.id,e)}catch(x){bad++;st=x.message}}));
 const e=[...M.values()].sort((a,b)=>a.date<b.date?-1:1),z=e.filter(x=>x.competitions[0].odds?.length);
 console.log(`>> ${l} maç ${e.length} hata ${bad} ${st} oran ${z.length} | ${e.slice(0,3).map(x=>x.date.slice(0,16)+' '+x.name).join(' ; ')} … ${e.at(-1)?.date.slice(0,10)||''}`);
 if(l==='esp.copa_del_rey'||l==='tur.1'){const x=e.at(-1)?.competitions[0];if(x)console.log('>>   '+JSON.stringify(x.competitors.map(c=>({a:c.team.abbreviation,n:c.team.displayName,c:c.team.color,c2:c.team.alternateColor,rec:c.records})))+JSON.stringify(x.odds?.[0]||0).slice(0,600))}}
