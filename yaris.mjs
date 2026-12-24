// UFC ve Formula 1: node yaris.mjs yeni.json. Kaynak ESPN'in açık servisi, sorgu sınırı yok.
// UFC dövüşleri maç gibi yeni.json'a girer (lig kodu xu; sonuç kazanan 1, kaybeden 0). Formula 1'in takvimi, sonuçları ve puan durumu f1.js'e yazılır.
import {readFileSync,writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),f=process.argv[2],Y=JSON.parse(readFileSync(f,'utf8')),now=Date.now(),GUN=864e5,B='https://site.api.espn.com/apis/',g8=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,'');V.M.push(...V.AZ||[]);
const al=async u=>{for(let i=0;i<3;i++)try{const r=await fetch(u,{signal:AbortSignal.timeout(30000)});if(r.ok)return await r.json()}catch(e){await new Promise(z=>setTimeout(z,2000))}return null},temiz=s=>String(s||'').replace(/[<>&"]/g,'').trim();
const RENK=['1a4fb4 fff','c8102e fff','0a7a3c fff','f58220 222','14306b f7d117','7a1f3d fff','222 fff','6a2fb0 fff','1a9fd0 fff','f7d117 222'];let n=0,so=0,od=0;Y.sonuc??={};Y.takim??={};Y.puan??={};Y.mac??=[];Y.iptal??=[];
// 1) UFC
const am=v=>v>0?100/(v+100):-v/(100-v),j=await al(`${B}site/v2/sports/mma/ufc/scoreboard?dates=${g8(now-3*GUN)}-${g8(now+45*GUN)}`),gor=new Set;
for(const e of j?.events||[])for(const c of e.competitions||[]){const q=[1,2].map(o=>c.competitors?.find(x=>x.order===o)),t=+new Date(c.date),st=c.status?.type||{};if(q.some(x=>!x?.athlete?.displayName||!+x.id)||!t)continue;
  const K=q.map(x=>'xu'+(+x.id).toString(36).toUpperCase().padStart(2,'0'));if(K.some(k=>!/^xu[A-Z0-9]{2,5}$/.test(k))||K[0]===K[1])continue;const v=V.M.find(m=>m[1]==='xu'&&m[2]===K[0]&&m[3]===K[1]&&Math.abs(new Date(m[4])-t)<3*GUN);gor.add(K.join());
  if(st.completed||st.state==='post'){if(v&&!V.R[v[0]]){const w=q.map(x=>x.winner===true?1:0);if(w[0]!==w[1]&&now>+new Date(v[4])+95*6e4){Y.sonuc[v[0]]=w;so++}else if(w[0]===w[1]&&now>t+12*36e5||/CANCEL|POSTP/.test(st.name))Y.iptal.push(v[0])}continue}
  if(/CANCEL|POSTP/.test(st.name)){if(v)Y.iptal.push(v[0]);continue}if(st.state!=='pre'||t<now+10*6e4)continue;
  q.forEach((x,i)=>{const k=K[i],r=(x.records?.[0]?.summary||'').match(/^(\d+)-(\d+)-(\d+)/);if(!V.T[k]&&!Y.takim[k])Y.takim[k]={ad:temiz(x.athlete.displayName).slice(0,24),renk:RENK[x.id%RENK.length]};if(r)Y.puan[k]=[0,0,+r[1],+r[3],+r[2]]});
  const m={lg:'xu',h:K[0],a:K[1],t:new Date(t).toISOString().slice(0,16)+'Z',ki:[+q[0].id,+q[1].id,1]};
  if(t<now+30*GUN){const o=(await al(`https://sports.core.api.espn.com/v2/sports/mma/leagues/ufc/events/${e.id}/competitions/${c.id}/odds`))?.items?.[0];if(o){const P={};for(const z of[o.homeAthleteOdds,o.awayAthleteOdds]){const i=z?.athlete?.$ref?.match(/athletes\/(\d+)/)?.[1],ml=z?.current?.moneyLine?.american??z?.moneyLine;if(i&&+ml)P[i]=am(+ml)}const a=P[q[0].id],b=P[q[1].id];if(a&&b&&a+b>.97&&a+b<1.25){m.o=[+(a/(a+b)).toFixed(4),0,+(b/(a+b)).toFixed(4)];od++}}}
  Y.mac.push(m);n++}
// kartı değişen dövüş listeden çıkar
if(j?.events?.length)for(const m of V.M)if(m[1]==='xu'&&!V.R[m[0]]&&+new Date(m[4])>now+36e5&&!gor.has(m[2]+','+m[3]))Y.iptal.push(m[0]);
writeFileSync(f,JSON.stringify(Y));
// 2) Formula 1
const AD=[[/Abu Dhabi/,'Abu Dabi','🇦🇪'],[/Australian/,'Avustralya','🇦🇺'],[/Austrian/,'Avusturya','🇦🇹'],[/Azerbaijan/,'Azerbaycan','🇦🇿'],[/Bahrain/,'Bahreyn','🇧🇭'],[/Belgian/,'Belçika','🇧🇪'],[/British/,'Britanya','🇬🇧'],[/Canadian|Canada/,'Kanada','🇨🇦'],[/Chinese/,'Çin','🇨🇳'],[/Dutch/,'Hollanda','🇳🇱'],[/Emilia/,'Emilia-Romagna','🇮🇹'],[/Hungarian/,'Macaristan','🇭🇺'],[/Italian|Italia/,'İtalya','🇮🇹'],[/Japanese/,'Japonya','🇯🇵'],[/Las Vegas/,'Las Vegas','🇺🇸'],[/Mexic/,'Meksika','🇲🇽'],[/Miami/,'Miami','🇺🇸'],[/Monaco/,'Monako','🇲🇨'],[/Portug/,'Portekiz','🇵🇹'],[/Saudi/,'Suudi Arabistan','🇸🇦'],[/Singapore/,'Singapur','🇸🇬'],[/Barcelona/,'Barselona','🇪🇸'],[/Madrid|Spanish|Espa/,'İspanya','🇪🇸'],[/S[aã]o Paulo|Brazil/,'Brezilya','🇧🇷'],[/Turkish|Turkey|T[uü]rkiye/i,'Türkiye','🇹🇷'],[/United States|USA/,'ABD','🇺🇸'],[/Qatar/,'Katar','🇶🇦']],
  OT={FP1:'1. antrenman',FP2:'2. antrenman',FP3:'3. antrenman',Qual:'Sıralama turları',SS:'Sprint sıralaması',SR:'Sprint',Race:'Yarış'},yad=n=>{const k=temiz(n).replace(/^(Qatar|Etihad) Airways /,''),x=AD.find(a=>a[0].test(k));return x?[x[1],x[2]]:[k.replace(/ Grand Prix.*/,''),'🏁']},bu=new Date(now).getUTCFullYear(),E=[];
for(const y of[bu,bu+1])for(const e of(await al(`${B}site/v2/sports/racing/f1/scoreboard?dates=${y}`))?.events||[]){const r=e.competitions?.find(c=>c.type?.abbreviation==='Race');if(!r)continue;const[ad,by]=yad(e.name),t=+new Date(r.date),bit=r.status?.type?.completed||(r.competitors||[]).some(x=>x.winner);
  if(/CANCEL|POSTP/.test(r.status?.type?.name||''))continue;E.push({ad,by,t,o:e.competitions.map(c=>[OT[c.type?.abbreviation]||c.type?.abbreviation||'',+new Date(c.date)]).filter(x=>x[0]&&x[1]),...(bit?{s:(r.competitors||[]).sort((a,b)=>a.order-b.order).slice(0,10).map(x=>temiz(x.athlete?.displayName))}:{})})}
const S=(await al(B+'v2/sports/racing/f1/standings'))?.children||[],pu=i=>(S[i]?.standings?.entries||[]).map(x=>[temiz(x.athlete?.displayName||x.team?.displayName),x.stats?.find(s=>s.name==='championshipPts'||s.type==='points')?.value||0]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]).slice(0,22);
if(E.length)writeFileSync('f1.js','window.F1='+JSON.stringify({at:new Date(now).toISOString().slice(0,16)+'Z',yil:+S[0]?.standings?.season||bu,Y:E.sort((a,b)=>a.t-b.t).filter(x=>x.t>now-300*GUN),P:pu(0),K:pu(1)})+';\n');
console.log(`::notice::UFC: ${n} dövüş (${od} beklentili), ${so} sonuç | F1: ${E.length} yarış, ${pu(0).length} pilot, ${pu(1).length} takım`);
