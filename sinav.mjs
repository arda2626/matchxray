// sinav.json: güç modelinin geçmiş sınavı. Her maç yalnızca kendinden önceki maçlarla tahmin edilir (piyasa beklentisi katılmaz).
// Kayıt: tür → {n: maç, d: doğru, k: [[aralık başı, maç, tutan, ortalama ihtimal]...]}
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {VOLL} from './ligler.mjs';
import {marj,futbol,fark,dc,Fi,FP,SP} from './guc.mjs';
if(!process.argv.includes('--zorla')&&existsSync('sinav.json')&&Date.now()-new Date(JSON.parse(readFileSync('sinav.json')).at)<6*864e5)process.exit();
const G=JSON.parse(readFileSync('gecmis.json','utf8')),KUPL={fk:'x-en',lk:'x-en',ck:'x-es',ik:'x-it'},LIG=['en','ch','es','it','de','fr','tr','nl','pt','be','sc','gr','sa'],AVR=['cl','ue','uc'],bas=Date.now()-365*864e5;
const sez=t=>new Date(t-181*864e5).getUTCFullYear(),tl={};for(const l of LIG)for(const m of G[l]||[])for(const t of[m[2],m[3]])tl[t+'|'+sez(+new Date(m[1]+'Z'))]=tl[t]=l;
const Lg=(t,z,l)=>tl[t+'|'+sez(z)]||tl[t]||KUPL[l]||'x-av',O={};
const yaz=(t,p,ok)=>{const o=O[t]??={n:0,d:0,b:{},br:0};o.n++;o.d+=ok;o.br+=(p-ok)**2;const k=Math.min(90,Math.floor(p*10+1e-9)*10),b=o.b[k]??=[0,0,0];b[0]++;b[1]+=ok;b[2]+=p};
const F=futbol([],FP);for(const m of[...LIG,...AVR,...Object.keys(KUPL)].flatMap(l=>(G[l]||[]).map(m=>{const t=+new Date(m[1]+'Z');return{t,lg:l,h:m[2],a:m[3],Lh:Lg(m[2],t,l),La:Lg(m[3],t,l),s:[m[4],m[5]],sut:[m[8],m[9]],is:[m[10],m[11]],n:m[7]}})).sort((a,b)=>a.t-b.t))F.isle(m,(m,l,n)=>{if(m.t<bas||!LIG.includes(m.lg)||n<5)return;
  let{p,over,both}=dc(...l.map(v=>Math.min(4.8,Math.max(.2,v))),FP.rho);p=p.map(v=>v**1.1);const s=p[0]+p[1]+p[2];p=p.map(v=>v/s);const r=m.s[0]>m.s[1]?0:m.s[0]===m.s[1]?1:2,i=p.indexOf(Math.max(...p)),g=m.s[0]+m.s[1]>2,k=m.s[0]>0&&m.s[1]>0;
  yaz('fut',p[i],+(i===r));yaz('alt',Math.max(over,1-over),+((over>=.5)===g));yaz('kg',Math.max(both,1-both),+((both>=.5)===k));const c=[p[0]+p[1],p[0]+p[2],p[1]+p[2]],j=c.indexOf(Math.max(...c));yaz('cs',c[j],+(j===0?r<2:j===1?r!==1:r>0))});
const T={};for(const l of['nb','el','nf','nh',...VOLL]){const U=fark(SP[l]);for(const m of G[l]||[])U.isle({t:+new Date(m[1]+'Z'),h:m[2],a:m[3],s:marj(l,m),n:m[7]},(m,z,n)=>{if(m.t<bas||n<5||m.s[0]===m.s[1])return;const v=Fi(z.mu/SP[l].sig),h=m.s[0]>m.s[1];yaz(VOLL.includes(l)?'vol':l,Math.max(v,1-v),+((v>=.5)===h));(T[l]??=[]).push(m.s[0]+m.s[1]-z.t)})}
if(process.argv.includes('--sap'))for(const l in T){const x=T[l],o=x.reduce((s,v)=>s+v,0)/x.length;console.log(l,'toplam sapması',Math.sqrt(x.reduce((s,v)=>s+(v-o)**2,0)/x.length).toFixed(2),'kayma',o.toFixed(2),x.length)}
writeFileSync('sinav.json',JSON.stringify({at:new Date().toISOString().slice(0,10),O:Object.fromEntries(Object.entries(O).map(([t,o])=>[t,{n:o.n,d:o.d,k:Object.entries(o.b).filter(([,b])=>b[0]>=20).map(([k,b])=>[+k,b[0],b[1],Math.round(b[2]/b[0]*100)])}]))}));
for(const t in O)console.log(t,O[t].n,(O[t].d/O[t].n*100).toFixed(1),Object.entries(O[t].b).map(([k,b])=>`${k}:${(b[2]/b[0]*100).toFixed(0)}→${(b[1]/b[0]*100).toFixed(0)}(${b[0]})`).join(' '));
