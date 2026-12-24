// EuroLeague: fikstür, sonuç, karne ve form ligin kendi açık adresinden. node euro.mjs yeni.json (cek.mjs'ten sonra, guncelle.mjs'ten önce)
import {readFileSync,writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),f=process.argv[2],Y=JSON.parse(readFileSync(f,'utf8')),now=Date.now(),GUN=864e5,n=new Date(),SZ=n.getUTCMonth()>=7?n.getUTCFullYear():n.getUTCFullYear()-1;
const K={PAR:'PTZ',BAR:'FCB',PAM:'VAL',BES:'BJK',PRS:'PAR',MUN:'BAY',MAD:'RMB',TEL:'MTA',RED:'CZV',IST:'EFS',ULK:'FEN',PAN:'PAO'},k=c=>{const x='el'+(K[c]||c);return V.T[x]?x:null};
let G;for(let i=0;i<3&&!G;i++)try{const r=await fetch(`https://api-live.euroleague.net/v2/competitions/E/seasons/E${SZ}/games?limit=500`,{signal:AbortSignal.timeout(25000)});if(r.ok)G=(await r.json()).data}catch(e){await new Promise(z=>setTimeout(z,3000))}
if(!G?.length){console.log('::warning::el: EuroLeague alınamadı');process.exit(0)}
Y.kod??={};(Y.gm??={}).el=G.filter(g=>g.played&&g.local.score>0).map(g=>['E'+SZ+'_'+g.gameCode,g.utcDate.slice(0,16),g.local.club.code,g.road.club.code,g.local.score,g.road.score,'FINAL',g.isNeutralVenue?1:0]);Y.elform={};const S={},bil=new Set();let ns=0,nm=0;
for(const g of G.sort((a,b)=>a.utcDate<b.utcDate?-1:1)){const h=k(g.local.club.code),a=k(g.road.club.code),t=+new Date(g.utcDate);if(!h||!a){bil.add(h?g.road.club.name:g.local.club.name);continue}
  const v=V.M.find(m=>m[1]==='el'&&m[2]===h&&m[3]===a&&Math.abs(new Date(m[4])-t)<3*GUN);if(v)Y.kod[v[0]]=g.gameCode;
  if(g.played&&g.local.score!==g.road.score&&g.local.score>0){const s=[g.local.score,g.road.score];if(v&&!V.R[v[0]]&&now>+new Date(v[4])+90*6e4){Y.sonuc[v[0]]=s;ns++}
    [[h,a,s,1],[a,h,[s[1],s[0]],0]].forEach(([x,r,[p,q],ev])=>{if(g.phaseType?.isGroupPhase!==false){const z=S[x]??=[0,0,0,0];z[p>q?0:1]++;z[2]+=p;z[3]+=q}const l=Y.elform[x]??=[[],''];l[0]=[[p>q?'G':'M',V.T[r][0],p+'-'+q,ev],...l[0]].slice(0,5);l[1]=g.utcDate.slice(0,10)})}
  else if(!g.played&&t>now&&t<now+16*GUN&&g.confirmedDate){Y.mac.push({lg:'el',h,a,t:new Date(t).toISOString().slice(0,16)+'Z',e:g.gameCode,ki:[g.local.club.code,g.road.club.code,g.isNeutralVenue?1:0],v:[g.venue?.name||'','','',1]});nm++}}
Object.entries(S).sort((a,b)=>b[1][0]/(b[1][0]+b[1][1])-a[1][0]/(a[1][0]+a[1][1])||(b[1][2]-b[1][3])-(a[1][2]-a[1][3])).forEach(([x,[g,m,p,q]],i)=>{Y.puan[x]=[i+1,0,g,0,m];Y.gol[x]=[g+m,p,q]});
if(bil.size)console.log('::warning::el: eşleşmeyen takım: '+[...bil].join(', '));
writeFileSync(f,JSON.stringify(Y));console.log(`EuroLeague: ${ns} sonuç, ${nm} yaklaşan maç, ${Object.keys(S).length} takım`);
