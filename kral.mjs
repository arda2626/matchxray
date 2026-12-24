// kral.json: liglerin en iyileri (futbolda gol ve asist; NBA, NFL ve NHL'de başlıca sıralamalar). Günde bir kez yenilenir.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {EK as EKL,LIGEK} from './ligler.mjs';
const W={};new Function('window',readFileSync('veri.js','utf8'))(W);const V=W.VERI;
// GC: takım → [ad, gol, maç] listesi; gol atma ihtimali bundan hesaplanır
const GC={};const eski=existsSync('kral.json')?JSON.parse(readFileSync('kral.json')):{at:0,L:{}};
if(!process.argv.includes('--zorla')&&Date.now()-new Date(eski.at)<20*36e5){console.log('kral.json güncel');process.exit()}
const LIG={tr:'soccer/tur.1',cl:'soccer/uefa.champions',ue:'soccer/uefa.europa',en:'soccer/eng.1',es:'soccer/esp.1',it:'soccer/ita.1',de:'soccer/ger.1',fr:'soccer/fra.1',ch:'soccer/eng.2',nl:'soccer/ned.1',pt:'soccer/por.1',be:'soccer/bel.1',sc:'soccer/sco.1',gr:'soccer/gre.1',sa:'soccer/ksa.1',nb:'basketball/nba',nf:'football/nfl',nh:'hockey/nhl'};for(const k of LIGEK)if(V.M.some(m=>m[1]===k&&new Date(m[4])>Date.now()))LIG[k]=EKL[k][0];
const AD={goalsLeaders:'Gol',assistsLeaders:'Asist',goals:'Gol',assists:'Asist',pointsPerGame:'Sayı',reboundsPerGame:'Ribaund',assistsPerGame:'Asist',passingYards:'Pas yardı',rushingYards:'Koşu yardı',receivingYards:'Yakalama yardı'},SIRA=['nb','nf','nh'];
// takım adı uygulamadaki takıma bağlanır; tanınmazsa kaynaktaki ad yazılır
const ES=new Function('return '+readFileSync('cek.mjs','utf8').match(/\bES=(\{[\s\S]*?\n?\});/)[1])();
const EK={BOU:'AFC Bournemouth',chWBA:'West Bromwich Albion',chWOL:'Wolverhampton Wanderers'};
const sade=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/gi,'o').replace(/ı/g,'i').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),lig=k=>/^[A-Z]/.test(k)?'en':k.slice(0,2);
const bul=(lg,ad)=>{const a=sade(ad);if(!a)return'';const av=['cl','ue'].includes(lg),z=Object.entries(V.T).filter(([k])=>av?!['nb','nf','nh','el','ck','fk','lk','ik','ch','sa'].includes(lig(k)):lig(k)===lg).filter(([k,t])=>[t[0],EK[k],...(ES[k]||[])].some(x=>sade(x)===a));return z.length===1?z[0][0]:ad};
const al=async u=>{for(let i=0;;i++)try{const r=await fetch(u,{signal:AbortSignal.timeout(2e4)});if(!r.ok)throw Error(r.status);return await r.json()}catch(e){if(i>1)throw e;await new Promise(r=>setTimeout(r,1500))}};
const temiz=s=>String(s||'').replace(/[<>&"]/g,'').trim().slice(0,40),L={...eski.L};
for(const[lg,yol]of Object.entries(LIG))try{
  const j=await al(`https://site.api.espn.com/apis/site/v${SIRA.includes(lg)?3:2}/sports/${yol}/${SIRA.includes(lg)?'leaders':'statistics'}`),K=Array.isArray(j.stats)?j.stats:j.stats?.categories||j.leaders?.categories||[],o=[];
  if(!SIRA.includes(lg)&&!['cl','ue'].includes(lg))for(const x of K.find(k=>k.name==='goalsLeaders')?.leaders||[]){const a=x.athlete||{},n=(a.statistics||[]).find?.(s=>s.name==='appearances')?.value,t=bul(lg,temiz(a.team?.displayName));if(V.T[t]&&n>=5&&x.value>=2)(GC[t]??=[]).push([temiz(a.displayName),x.value,n])}
  for(const k of K){const ad=lg==='nh'&&k.name==='points'?'Puan':AD[k.name];if(!ad||o.some(x=>x[0]===ad))continue;
    const l=(k.leaders||[]).slice(0,10).map(x=>{const a=x.athlete||{},t=a.team||x.team||{},m=(a.statistics||[]).find?.(s=>s.name==='appearances')?.value;return[temiz(a.displayName),bul(lg,temiz(t.displayName||t.shortDisplayName||t.abbreviation)),SIRA.includes(lg)?String(x.displayValue).split(/[ ,](?=[A-Z])/)[0]:x.value,Number.isInteger(m)?m:null]}).filter(x=>x[0]&&x[2]!=null);
    if(l.length>2)o.push([ad,l])}
  if(o.length)L[lg]=o;console.log(lg,o.map(x=>x[0]+':'+x[1][0].join('/')).join(' | ')||'yok '+K.map(k=>k.name).join())}catch(e){console.log(lg,'alınamadı',e.message)}
writeFileSync('kral.json',JSON.stringify({at:new Date().toISOString().slice(0,16)+'Z',L,GC:Object.keys(GC).length?GC:eski.GC||{}}));console.log('golcü',Object.keys(GC).length,'takım',Object.values(GC).flat().length,'oyuncu');
