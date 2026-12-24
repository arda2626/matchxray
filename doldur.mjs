// Tek seferlik: ligler.mjs'teki liglerin eski maçlarını toplar. node doldur.mjs 2025-01-01 cikti.json
import {writeFileSync} from 'node:fs';import {EK,NO} from './ligler.mjs';
const bas=+new Date(process.argv[2]+'T00:00Z'),al=async u=>{for(let i=0;i<4;i++)try{const r=await fetch(u,{signal:AbortSignal.timeout(3e4)});if(r.ok)return await r.json();if(r.status===404||r.status===400)return null}catch(e){await new Promise(z=>setTimeout(z,1500*(i+1)))}return null},g=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,'');
const O={},ID={},A='https://site.api.espn.com/apis/site/v2/sports/';for(const k in EK)O[k]={};
Object.assign(ID,NO);
const isle=(k,E)=>{for(const e of E){const c=e.competitions?.[0],q=c?.status?.type,C=['home','away'].map(h=>c?.competitors?.find(x=>x.homeAway===h));if(!q?.completed||C.some(x=>!x?.team)||/POSTP|CANCEL|ABAND|FORF/.test(q.name))continue;const st=n=>C.map(x=>{const v=x.statistics?.find(z=>z.name===n)?.displayValue;return v==null||v===''?null:+v}),s=C.map(x=>+x.score);if(!s.every(Number.isInteger))continue;
  O[k][e.id]=[+e.id,new Date(c.date||e.date).toISOString().slice(0,16),+C[0].team.id,+C[1].team.id,...s,q.name.replace('STATUS_',''),c.neutralSite?1:0,...(k==='gl'||k==='bl'?[]:[...st('totalShots'),...st('shotsOnTarget')])]}};
const D=[];for(let t=bas;t<Date.now();t+=864e5)D.push(t);let n=0,bos=0,orn='';
for(let i=0;i<D.length;i+=12)await Promise.all(D.slice(i,i+12).map(async t=>{const j=await al(`${A}soccer/all/scoreboard?dates=${g(t)}&limit=1000`);if(!j){bos++;return}for(const e of j.events||[]){n++;const l=(e.uid||'').match(/~l:(\d+)/)?.[1],k=ID[l];if(!orn)orn=e.uid+' '+Object.keys(e).join();if(k&&k!=='hz')isle(k,[e])}}));
for(const k of['gl','bl'])for(let i=0;i<D.length;i+=12)await Promise.all(D.slice(i,i+12).map(async t=>{const j=await al(`${A}${EK[k][0]}/scoreboard?dates=${g(t)}`);if(j)isle(k,j.events||[])}));
console.log('toplam',n,'bos',bos,orn);for(const k in O)console.log('SAY',k,Object.keys(O[k]).length,EK[k][1],Object.values(O[k]).filter(m=>m[10]!=null).length);
writeFileSync(process.argv[3],JSON.stringify(Object.fromEntries(Object.entries(O).map(([k,v])=>[k,Object.values(v).sort((a,b)=>a[1]<b[1]?-1:1)]))));
