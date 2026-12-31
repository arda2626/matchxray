// Maç öncesi bilgiler: son 5 maç, eksikler, cezalı olabilecekler, stat, zemin ve hava. node saha.mjs yeni.json
// yeni.json cek.mjs'in çıktısıdır (maçın kaynak numarası ve statı oradan gelir). Hava yalnızca önümüzdeki 9 gün için vardır.
// Hava: MET Norway (CC BY 4.0). Stat yeri: OpenStreetMap; bir kez bulunur, yer.json'da saklanır. Bunlar ihtimal hesabına girmez.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),Y=JSON.parse(readFileSync(process.argv[2],'utf8')),GUN=864e5,now=Date.now(),UA={'user-agent':'MatchXray/1.0 github.com/arda2626/matchxray'};
V.M.push(...V.AZ||[]);
const al=async(u,h)=>{for(let i=0;i<3;i++)try{const r=await fetch(u,{headers:h||{},signal:AbortSignal.timeout(25000)});if(r.ok)return await r.json();if(r.status<500&&r.status!==429)return null}catch(e){}finally{if(i)await new Promise(z=>setTimeout(z,2000*i))}return null};
const oku2=(f,d)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):d,YER=oku2('yer.json',{}),eski=existsSync('saha.js')?JSON.parse(readFileSync('saha.js','utf8').replace(/^window\.SAHA=/,'').replace(/;\s*$/,'')):{};
const L=(Y.mac||[]).filter(m=>m.e&&+new Date(m.t)<now+31*GUN).sort((a,b)=>a.t<b.t?-1:1).map(m=>({...m,id:V.M.find(x=>x[1]===m.lg&&x[2]===m.h&&x[3]===m.a&&Math.abs(new Date(x[4])-new Date(m.t))<3*GUN)?.[0]})).filter(m=>m.id);
if(!L.length&&eski.M){console.log('::warning::saha: ana kaynaktan maç gelmedi, eski bilgiler korundu');process.exit(0)}
const SAL=(Y.mac||[]).filter(m=>!m.e&&m.v?.[0]).map(m=>[V.M.find(x=>x[1]===m.lg&&x[2]===m.h&&x[3]===m.a&&Math.abs(new Date(x[4])-new Date(m.t))<3*GUN)?.[0],m.v[0]]).filter(x=>x[0]);
const DUR={Out:'Yok','Injured Reserve':'Uzun süre yok',Doubtful:'Oynaması zor',Questionable:'Şüpheli','Day-To-Day':'Günlük takipte',Suspension:'Cezalı','Physically Unable to Perform':'Uzun süre yok'};
const YARA={ankle:'ayak bileği',knee:'diz',hamstring:'arka adale',thigh:'uyluk',groin:'kasık',calf:'baldır',back:'bel',shoulder:'omuz',foot:'ayak',hand:'el',wrist:'el bileği',finger:'parmak',thumb:'baş parmak',elbow:'dirsek',hip:'kalça',head:'baş',concussion:'beyin sarsıntısı',illness:'hastalık',achilles:'aşil',quadriceps:'ön adale',quad:'ön adale',neck:'boyun',ribs:'kaburga',rib:'kaburga',chest:'göğüs',toe:'ayak parmağı',leg:'bacak',arm:'kol',abdomen:'karın',oblique:'karın',muscle:'kas',muscular:'kas',cruciate:'çapraz bağ',shin:'kaval kemiği','lower body':'alt vücut','upper body':'üst vücut',biceps:'pazı',eye:'göz',heel:'topuk',pectoral:'göğüs',personal:'özel neden',rest:'dinlendirme',nose:'burun',jaw:'çene',adductor:'kasık',facial:'yüz',pelvis:'kalça',undisclosed:''};
const yara=x=>{x=String(x||'').toLowerCase();const k=Object.keys(YARA).sort((a,b)=>b.length-a.length).find(k=>new RegExp('\\b'+k+'\\b').test(x));return k?YARA[k]:''};
const AY={Jan:'Ocak',Feb:'Şubat',Mar:'Mart',Apr:'Nisan',May:'Mayıs',Jun:'Haziran',Jul:'Temmuz',Aug:'Ağustos',Sep:'Eylül',Oct:'Ekim',Nov:'Kasım',Dec:'Aralık'};
// Premier Lig eksikleri: resmî fantezi oyununun açık listesi
const EN={};{const f=await al('https://fantasy.premierleague.com/api/bootstrap-static/',{'user-agent':'Mozilla/5.0'}),K={BHA:'BRI',LIV:'LFC',CHE:'CFC'},tk=Object.fromEntries((f?.teams||[]).map(t=>[t.id,K[t.short_name]||t.short_name]));
  for(const x of(f?.elements||[]).filter(x=>['i','d','s'].includes(x.status)).sort((a,b)=>b.now_cost-a.now_cost)){const d=x.news?.match(/(?:back|until) (\d+) (\w{3})/),c=x.chance_of_playing_next_round;(EN[tk[x.team]]??=[]).push([x.web_name,x.status==='s'?'Cezalı':c?`Oynama ihtimali %${c}`:'Yok',[yara(x.news),d&&AY[d[2]]?`dönüş ${d[1]} ${AY[d[2]]}`:''].filter(Boolean).join(', ')])}}
const B='https://site.api.espn.com/apis/site/v2/sports/',M={},kirmizi=new Map();
const son=async id=>{if(!kirmizi.has(id[1]))kirmizi.set(id[1],(async()=>{const s=await al(B+id[0]+'/summary?event='+id[1]);return(s?.keyEvents||[]).filter(k=>/Red Card/i.test(k.type?.text||'')).map(k=>[String(k.team?.id),k.participants?.[0]?.athlete?.displayName]).filter(x=>x[1])})());return kirmizi.get(id[1])};
// takım bilgisi bir kez alınır; önce en yakın maçına bakılır. F: [sonuç, rakip, kendi-rakip skoru, ev mi], son maç günü; S: eksikler; C: son maçında kırmızı görenler
const F={},S={},C={},is=new Map();for(const m of L){M[m.id]={e:+m.e,...(m.v?.[0]?{y:m.v[0],k:m.v[3]}:{})};if(m.lg==='el')continue;if(!F[m.h]||!F[m.a]||m.lg==='nf'){F[m.h]??=1;F[m.a]??=1;is.set(m.id,m)}}
for(const k in F)delete F[k];
const bir=async m=>{const s=await al(B+m.yol+'/summary?event='+m.e);if(!s)return;
  const ids=['home','away'].map(y=>String(s.header?.competitions?.[0]?.competitors?.find(c=>c.homeAway===y)?.team?.id));
  if(m.lg==='nf'&&typeof s.gameInfo?.venue?.grass==='boolean')M[m.id].z=s.gameInfo.venue.grass?1:0;
  await Promise.all([m.h,m.a].map(async(k,i)=>{if(F[k])return;const E=[...(s.lastFiveGames||[]).find(x=>String(x.team?.id)===ids[i])?.events||[]].filter(e=>e.gameResult&&+new Date(e.gameDate)<now).sort((a,b)=>new Date(b.gameDate)-new Date(a.gameDate)).slice(0,5);
    if(E.length)F[k]=[E.map(e=>{const ev=String(e.homeTeamId)===ids[i];return[{W:'G',L:'M'}[e.gameResult]||'B',e.opponent?.displayName||'',ev?`${e.homeTeamScore}-${e.awayTeamScore}`:`${e.awayTeamScore}-${e.homeTeamScore}`,ev?1:0]}),E[0].gameDate.slice(0,10)];
    const x=(s.injuries||[]).find(x=>String(x.team?.id)===ids[i])?.injuries;if(x)S[k]=x.filter(x=>x.athlete&&!/Active|Probable/i.test(x.status)).sort((a,b)=>/Quest|Day/.test(a.status)-/Quest|Day/.test(b.status)).slice(0,8).map(x=>[x.athlete.displayName,DUR[x.status]||'Şüpheli',yara(x.details?.type||x.type?.description)]);
    if(m.yol.startsWith('soccer/')&&E[0]){const r=(await son([m.yol,E[0].id])).filter(x=>x[0]===ids[i]).map(x=>x[1]);if(r.length)C[k]=r}}))};
{const q=[...is.values()];await Promise.all(Array.from({length:8},async()=>{while(q.length)await bir(q.shift())}))}
for(const[id,y]of SAL)M[id]={y:y.toLocaleLowerCase('tr').replace(/(^|[\s.-])(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase('tr')).replace(/^Tvf /,'TVF '),k:1};
// canlı skor için kaynak numarası; başlamış maçın bilgisi iki gün durur
for(const[id,m]of Object.entries(eski.M||{}))if(!M[id]&&V.M.some(x=>x[0]===id&&now-new Date(x[4])<2*GUN))M[id]=m;
for(const[id,e]of Object.entries(Y.kod||{}))if(V.M.some(x=>x[0]===id&&Math.abs(now-new Date(x[4]))<2*GUN)){(M[id]??={}).e=+e;if(Y.sz?.[id])M[id].b=1;else if(Y.sz)delete M[id].b}
Object.assign(F,Y.elform||{});
for(const k in EN)S[k]=EN[k].slice(0,8);
// HAVA: yalnızca açık havada oynanan sporlar
const SEM={clearsky:'Açık',fair:'Az bulutlu',partlycloudy:'Parçalı bulutlu',cloudy:'Bulutlu',fog:'Sisli',lightrain:'Hafif yağmur',rain:'Yağmur',heavyrain:'Kuvvetli yağmur',lightrainshowers:'Hafif sağanak',rainshowers:'Sağanak yağmur',heavyrainshowers:'Kuvvetli sağanak',lightsleet:'Karla karışık yağmur',sleet:'Karla karışık yağmur',heavysleet:'Karla karışık yağmur',lightsnow:'Hafif kar',snow:'Kar',heavysnow:'Yoğun kar',lightsnowshowers:'Hafif kar',snowshowers:'Kar',heavysnowshowers:'Yoğun kar'};
const hava=new Map();let yeni=0;
for(const m of L){if(!m.v?.[0]||m.v[3]||+new Date(m.t)>now+9.5*GUN||['nb','nh'].includes(m.lg))continue;const k=m.v.slice(0,3).join('|');
  if(YER[k]===undefined&&yeni<70){yeni++;let r=null;for(const[s,st]of[[`${m.v[0]}, ${m.v[1]}, ${m.v[2]}`,1],[`${m.v[0]}, ${m.v[2]}`,1],[`${m.v[1]}, ${m.v[2]}`,0]]){await new Promise(z=>setTimeout(z,1100));r=(await al('https://nominatim.openstreetmap.org/search?format=json&limit=3&q='+encodeURIComponent(s),UA))?.find(x=>!st||/stadium|sports_centre|pitch/.test(x.type));if(r)break}YER[k]=r?[+(+r.lat).toFixed(2),+(+r.lon).toFixed(2)]:null}
  const y=YER[k];if(!y)continue;const h=y.join();if(!hava.has(h)){await new Promise(z=>setTimeout(z,80));hava.set(h,(await al(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${y[0]}&lon=${y[1]}`,UA))?.properties?.timeseries||[])}
  // maçın ortasına en yakın tahmin
  const t=+new Date(m.t)+36e5,z=hava.get(h).reduce((a,b)=>!a||Math.abs(new Date(b.time)-t)<Math.abs(new Date(a.time)-t)?b:a,null);if(!z||Math.abs(new Date(z.time)-t)>4*36e5)continue;
  const d=z.data,i=d.instant.details,n=d.next_1_hours||d.next_6_hours||d.next_12_hours,s=String(n?.summary?.symbol_code||'').replace(/_.*/,'').replace(/andthunder/,'');M[m.id].h=[Math.round(i.air_temperature),Math.round(i.wind_speed*3.6),SEM[s]||'',+((d.next_1_hours||d.next_6_hours)?.details?.precipitation_amount||0).toFixed(1)]}
const n=Object.keys(F).length;if(!n){console.log('::warning::saha: bilgi alınamadı, dosya değişmedi');process.exit(0)}
// bu sefer alınamayan takımın eski bilgisi korunur
for(const k in eski.F||{})if(!F[k]&&V.M.some(m=>(m[2]===k||m[3]===k)&&+new Date(m[4])>now))F[k]=eski.F[k];
writeFileSync('yer.json',JSON.stringify(YER).replace(/\],/g,'],\n')+'\n');writeFileSync('saha.js','window.SAHA='+JSON.stringify({at:new Date().toISOString().slice(0,16)+'Z',F,S,C,M})+';\n');
console.log(`Saha: ${L.length} maç, ${n} takımın formu, ${Object.keys(S).length} takımın eksikleri, ${Object.keys(C).length} takımda kırmızı kart, ${Object.values(M).filter(o=>o.h).length} maçın havası`);
