// Tenis (ATP ve WTA tek erkekler/kadınlar): node tenis.mjs
// Oyuncu gücü (Elo) biten maçlarla güncellenir, tenis-guc.json'da saklanır; sayfanın okuduğu tenis.js yazılır.
// 2025 ve 2026'nın yaklaşık 20 bin maçıyla kuruldu. Ana tablo maçlarında, yalnızca önceki maçlara bakarak kazananı bilme oranı:
// erkekler %64 (dört büyük turnuvada %68), kadınlar %63. Zemin, sakatlık ve yorgunluk hesaba katılmaz.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const GUN=864e5,now=Date.now(),F='tenis-guc.json',G=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{P:{},I:{},yil:2025};
const al=async u=>{for(let i=0;i<4;i++)try{const r=await fetch(u,{signal:AbortSignal.timeout(40000)});if(r.ok)return await r.json()}catch(e){await new Promise(z=>setTimeout(z,2000))}return null};
const gor=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,'');
const mac=new Map(),yak=[],T={},rank={};let gelen=0;
// geçmişi tek seferde doldurmak için GERI=720 verilebilir
const GERI=+process.env.GERI||6;
for(const tur of['atp','wta']){const B='https://site.api.espn.com/apis/site/v2/sports/tennis/'+tur,D=[];for(let t=now-GERI*GUN;t<now+24*GUN;t+=2*GUN)D.push(gor(t));
  for(let i=0;i<D.length;i+=6)for(const d of await Promise.all(D.slice(i,i+6).map(x=>al(B+'/scoreboard?dates='+x)))){if(!d)continue;gelen++;for(const e of d.events||[]){T[e.id]=[e.name,e.date,e.endDate,!!e.major,(T[e.id]?.[4]||'')];
    for(const g of e.groupings||[]){const s=g.grouping?.slug||'';if(!/^(wo)?mens-singles$/.test(s))continue;const lg=s[0]==='w'?'tw':'ta';if(!T[e.id][4].includes(lg))T[e.id][4]+=lg;
      for(const c of g.competitions||[]){const P=[1,2].map(o=>c.competitors?.find(x=>x.order===o));if(P.some(x=>!x?.athlete||!(+x.id>0)||/TBD/i.test(x.athlete.displayName||'TBD')))continue;
        const q=c.status?.type||{},r=c.round?.displayName||'',o={id:lg+c.id,lg,t:+new Date(c.date),saat:c.timeValid!==false,ele:/Qual/.test(r),r,e:e.id,p:P.map(x=>x.id),ad:P.map(x=>[x.athlete.displayName,x.athlete.flag?.href?.match(/\/(\w+)\.png/)?.[1]||''])};
        if(q.state==='pre')yak.push(o);
        else if(q.completed||q.state==='post'){const L=P.map(x=>(x.linescores||[]).map(l=>+l.value)),z=[0,0];L[0].forEach((v,i)=>{const w=L[1][i];if(v!==w)z[v>w?0:1]++});mac.set(o.id,{...o,w:P[0].winner?0:P[1].winner?1:-1,z,tam:q.name==='STATUS_FINAL',bos:/WALK|CANC|POSTP/.test(q.name)})}}}}}
  const r=await al(B+'/rankings');for(const x of r?.rankings?.[0]?.ranks||[])if(x.athlete?.id)rank[(tur[0]==='a'?'ta':'tw')+x.athlete.id]=[x.current,x.points,x.athlete.displayName]}
if(!gelen||Object.keys(rank).length<100){console.log('::warning::tenis: veri alınamadı, dosya değişmedi');process.exit(0)}
const oyn=(lg,id,ad,ele)=>{const p=G.P[lg+id]??={ad:'',u:'',g:ele?1350:1500,n:0,w:0,l:0};if(ad){p.ad=ad[0];if(ad[1])p.u=ad[1]}return p};
const ih=(lg,a,b,bes)=>1/(1+10**(-(a-b)*.95*(bes?1.25:1)/400));
let yeni=0;for(const m of[...mac.values()].sort((a,b)=>a.t-b.t)){if(G.I[m.id]||m.w<0||m.bos||m.t>now)continue;G.I[m.id]=1;yeni++;
  const[a,b]=m.p.map((p,i)=>oyn(m.lg,p,m.ad[i],m.ele)),y=new Date(m.t).getUTCFullYear();if(y>G.yil){G.yil=y;for(const p of Object.values(G.P))p.w=p.l=0}
  const s=1-m.w,e=1/(1+10**(-(a.g-b.g)/400)),A=m.lg==='ta'?120:150,k=p=>A/(p.n+5)**.4,ka=k(a),kb=k(b);a.g+=ka*(s-e);b.g-=kb*(s-e);a.n++;b.n++;if(y===G.yil){a[m.w?'l':'w']++;b[m.w?'w':'l']++}
  // son 5 maç: [kazandı mı, rakip, setler]
  [[a,b,m.z,!m.w],[b,a,[...m.z].reverse(),!!m.w]].forEach(([p,r,z,k])=>{p.s=[[k?1:0,r.ad,z.join('-')],...(p.s||[])].slice(0,5)});G.I[m.id]=m.t}
for(const k in G.I)if(G.I[k]<now-60*GUN)delete G.I[k];
for(const p of Object.values(G.P))p.g=+p.g.toFixed(1);
// SAYFA
const eski=existsSync('tenis.js')?JSON.parse(readFileSync('tenis.js','utf8').replace(/^window\.TENIS=/,'').replace(/;\s*$/,'')):{M:[],R:{}},M=new Map(eski.M.map(m=>[m[0],m])),R=eski.R;
for(const[k,v]of Object.entries(rank)){const p=oyn(k.slice(0,2),k.slice(2));p.ad||=v[2]}
for(const m of yak){if(m.ele||m.t<now-GUN||m.t>now+24*GUN)continue;const[a,b]=m.p.map((p,i)=>oyn(m.lg,p,m.ad[i]));if(a.n<5||b.n<5)continue;const id='t-'+m.id,t=m.saat?m.t:Math.floor(m.t/GUN)*GUN+20.98*36e5;if(M.has(id)&&t<now)continue;if(t<now)continue;
  const bes=m.lg==='ta'&&T[m.e][3],p=+(100*ih(m.lg,a.g,b.g,bes)).toFixed(1);M.set(id,[id,m.lg,m.lg+m.p[0],m.lg+m.p[1],new Date(t).toISOString().slice(0,16)+'Z',[p,0,+(100-p).toFixed(1)],0,0,{e:T[m.e][0],r:m.r,...(bes?{b:1}:{}),...(m.saat?{}:{s:1})}])}
for(const m of mac.values()){const id='t-'+m.id;if(!M.has(id))continue;if(m.bos||!m.tam||m.w<0){M.delete(id);delete R[id]}else R[id]=m.z}
for(const[id,m]of M)if(+new Date(m[4])<now-45*GUN||!R[id]&&+new Date(m[4])<now-6*GUN){M.delete(id);delete R[id]}
const RENK={usa:'1d3f94 d8232a',ita:'1a6fd0 fff',esp:'d8232a f7c600',fra:'1a3f9c d8232a',ger:'222 f7c600',gbr:'1a2f6a d8232a',aus:'0a7a3c f7c600',srb:'c0142c 1a3f94',ser:'c0142c 1a3f94',cro:'d8232a fff',cze:'1a4fa0 d8232a',rus:'fff 1a4fa0',ukr:'1a6fd0 f7d117',pol:'fff d8232a',kaz:'0aa5c0 f7c600',blr:'c0142c 0a8a3c',chn:'d8232a f7d117',jpn:'fff d8232a',can:'d8232a fff',arg:'7ab8e6 fff',bra:'f7d117 0a8a3c',sui:'d8232a fff',aut:'d8232a fff',bel:'222 d8232a',ned:'f58220 1a3f94',den:'c0142c fff',nor:'c0142c 1a2f6a',swe:'1a5bb4 f7d117',fin:'fff 1a4fa0',gre:'1a6fd0 fff',tur:'d8232a fff',bul:'fff 0a8a3c',rom:'f7c600 1a3f94',rou:'f7c600 1a3f94',hun:'0a7a3c d8232a',svk:'1a4fa0 d8232a',slo:'0a7a4a 1a4fa0',bih:'1a3f94 f7c600',por:'c0142c 0a7a3c',lat:'7a1f2d fff',ltu:'f7c600 0a7a3c',est:'1a6fd0 222',geo:'fff d8232a',arm:'d8232a f58220',uzb:'0a95c0 0a8a3c',egy:'d8232a 222',rsa:'0a7a3c f7c600',tun:'d8232a fff',ind:'f58220 0a7a3c',ina:'d8232a fff',phi:'1a4fa0 d8232a',tha:'1a2f6a d8232a',kor:'fff 1a3f94',hkg:'d8232a fff',tpo:'1a4fa0 d8232a',chi:'d8232a 1a3f94',col:'f7d117 1a3f94',per:'d8232a fff',mex:'0a7a3c d8232a',bol:'0a7a3c f7c600',par:'d8232a 1a3f94',ecu:'f7d117 1a3f94',mon:'d8232a fff',lbn:'d8232a 0a7a3c',isr:'fff 1a5bb4',irl:'0a8a4a f58220',lux:'7ab8e6 d8232a',cyp:'fff f58220',mda:'1a4fa0 f7c600'};
const Tk={},KIT={},ekle=k=>{const p=G.P[k],r=rank[k];if(!p||Tk[k])return;Tk[k]=[p.ad,r?r[0]:999,r?r[1]:0,p.w,0,p.l,Math.round(p.g),p.n>=8?1:0,p.s||[]];KIT[k]=RENK[p.u]||'5b6478 fff'};
Object.keys(rank).sort((a,b)=>rank[a][0]-rank[b][0]).forEach(ekle);for(const m of M.values()){ekle(m[2]);ekle(m[3])}
const tv=Object.values(T).filter(t=>+new Date(t[2])>now&&+new Date(t[1])<now+30*GUN&&t[4]).sort((a,b)=>new Date(a[1])-new Date(b[1])).map(t=>[t[0].replace(/ (presented|sponsored) by .*$/i,''),t[1].slice(0,10),new Date(+new Date(t[2])-12*36e5).toISOString().slice(0,10),t[3]?1:0,t[4]]);
writeFileSync(F,'{"yil":'+G.yil+',"P":{\n'+Object.entries(G.P).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n},"I":'+JSON.stringify(G.I)+'}\n');
writeFileSync('tenis.js','window.TENIS='+JSON.stringify({yil:G.yil,T:Tk,KIT,TV:tv,R,M:[...M.values()].sort((a,b)=>a[4]<b[4]?-1:1)})+';\n');
console.log(`Tenis: ${yeni} yeni sonuç, ${M.size} maç, ${Object.keys(Tk).length} oyuncu, ${tv.length} turnuva`);
