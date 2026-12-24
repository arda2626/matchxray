// NBA, NFL, NHL, Şampiyonlar Ligi ve beş büyük ligin skor, fikstür ve puan durumunu ESPN'in açık adresinden alır.
// Anahtar gerekmez. node cek.mjs yeni.json, ardından node guncelle.mjs yeni.json ve node ist.mjs yeni.json
// GERI=160 ortam değişkeni, korner ve kart istatistiği için geçmiş 160 günü de tarar (tek seferlik doldurma).
// Takımlar ADIYLA eşleşir; eşleşmeyen takım atlanır ve uyarı olarak yazılır.
import {writeFileSync} from 'node:fs';
import {oku} from './hesap.mjs';
const V=oku(),now=Date.now(),GUN=864e5,GERI=Math.max(6,+process.env.GERI||6),cikti=process.argv[2]||'yeni.json';
const LIG={nb:'basketball/nba',nf:'football/nfl',nh:'hockey/nhl',cl:'soccer/uefa.champions',en:'soccer/eng.1',es:'soccer/esp.1',it:'soccer/ita.1',de:'soccer/ger.1',fr:'soccer/fra.1',tr:'soccer/tur.1',nl:'soccer/ned.1',pt:'soccer/por.1',be:'soccer/bel.1',sc:'soccer/sco.1',ch:'soccer/eng.2',gr:'soccer/gre.1',sa:'soccer/ksa.1',ue:'soccer/uefa.europa',ck:'soccer/esp.copa_del_rey',fk:'soccer/eng.fa',lk:'soccer/eng.league_cup',ik:'soccer/ita.coppa_italia'};
// listede olmayan takımın kendiliğinden eklendiği ligler; kupalarda ve Avrupa Ligi'nde takımlar şu liglerde aranır
const YENI=['ch','gr','sa','ue','ck','fk','lk','ik'],KUP={ck:['es','ck'],fk:['en','ch','fk'],lk:['en','ch','lk'],ik:['it','ik'],ue:['en','es','it','de','fr','nl','pt','be','sc','tr','gr','ue']};
const ABD=['nb','nf','nh'];
// veri.js'teki adı kaynaktakinden farklı olan takımlar
const ES={BRI:['Brighton & Hove Albion'],TOT:['Tottenham Hotspur'],NEW:['Newcastle United'],LEE:['Leeds United'],
  trGS:['Galatasaray'],trFB:['Fenerbahce'],trBJK:['Besiktas'],trAMD:['Amed SFK'],trKAS:['Kasimpasa'],trIBF:['Istanbul Basaksehir'],trRIZ:['Caykur Rizespor'],trGOZ:['Goztepe'],trGEN:['Genclerbirligi'],trCOR:['Çorum FK'],trERZ:['Erzurum BB'],trGFK:['Gaziantep FK'],trEYP:['Eyupspor'],
  nlAJA:['Ajax Amsterdam'],nlTWE:['FC Twente'],nlGRO:['FC Groningen'],nlUTR:['FC Utrecht'],nlCAM:['SC Cambuur'],nlZWO:['PEC Zwolle'],nlADO:['ADO Den Haag'],ptFAM:['FC Famalicao','Famalicao'],ptEST:['Estrela'],ptVIS:['Académico de Viseu','Academico Viseu','Viseu'],ptGUI:['Vitória de Guimarães','Vitoria de Guimaraes','Guimarães'],ptBRA:['Sporting Braga'],
  beCHA:['Royal Charleroi SC'],beCER:['Cercle Brugge KSV'],beKOR:['KV Kortrijk'],beWES:['KVC Westerlo'],beLEU:['Oud-Heverlee Leuven','OH Leuven'],beAND:['RSC Anderlecht'],beGNK:['KRC Genk','Racing Genk'],beGEN:['KAA Gent'],beANT:['Royal Antwerp'],beMEC:['KV Mechelen'],beSTR:['Sint-Truidense','Sint-Truidense VV','St.-Truiden'],beSTA:['Standard Liege'],beZUL:['Zulte-Waregem','SV Zulte Waregem'],beBEV:['SK Beveren','Waasland-Beveren'],beLOU:['RAAL La Louvière'],beLOM:['Lommel SK'],scSTM:['St Mirren'],scHEA:['Heart of Midlothian'],esATH:['Athletic Club'],esALA:['Deportivo Alavés'],esDEP:['Deportivo La Coruña','Deportivo de La Coruña'],esRAC:['Racing de Santander','Real Racing Club'],esESP:['RCD Espanyol'],
  itINT:['Internazionale','Inter Milan'],itACM:['AC Milan'],itROM:['AS Roma'],itVEN:['Venezia'],
  deBMU:['Bayern Munich'],deLEV:['Bayer Leverkusen'],deBVB:['Borussia Dortmund'],deSCF:['SC Freiburg'],deSVE:['SV Elversberg','SV 07 Elversberg'],deTSG:['TSG Hoffenheim','1899 Hoffenheim'],deKOE:['FC Cologne','1. FC Köln','Cologne'],deM05:['Mainz 05'],deVFB:['VfB Stuttgart'],deHSV:['Hamburg SV','Hamburger SV'],dePAD:['SC Paderborn 07','SC Paderborn'],deUNI:['1. FC Union Berlin'],deBMG:['Borussia Mönchengladbach','Borussia Monchengladbach'],deFCA:['FC Augsburg'],
  frPSG:['Paris Saint-Germain'],frOLM:['Marseille','Olympique Marseille'],frOL:['Lyon','Olympique Lyonnais'],frASM:['AS Monaco'],frREN:['Stade Rennais'],frSTB:['Stade Brestois','Stade Brestois 29'],frEST:['ESTAC Troyes'],frHAC:['Le Havre AC'],frAUX:['AJ Auxerre'],
  ptPOR:['FC Porto'],ptSCP:['Sporting CP','Sporting Lisbon'],nlPSV:['PSV Eindhoven'],nlFEY:['Feyenoord Rotterdam'],beUSG:['Union St.-Gilloise','Royale Union Saint-Gilloise','Union Saint-Gilloise'],
  clBOG:['Bodo/Glimt'],clAEK:['AEK Athens'],clSLA:['Slavia Prague'],clASK:['LASK Linz']};
const sade=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/gi,'o').replace(/ı/g,'i').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
const lig=k=>/^[A-Z]/.test(k)?'en':k.slice(0,2);
// kaynakta rengi olmayan ya da yanlış olan takımların forma renkleri
const KITS=Object.fromEntries(`chMID d81921 fff;chWOL fdb913 222;chWBA fff 14306b;chSTK d8001c fff;chBIR 1a4fb4 fff;chSOU d8001c fff;chSWA fff 222;chWHU 7a263a 7ab8e6;chNOR f7d117 0a8a3c;chSHU d8001c fff;chQPR fff 1a4fb4;chWXM d8001c fff;chBOL fff 14306b;chPOR 1a4fb4 fff;chBLK 1a4fb4 fff;chCAR 1a4fb4 fff;chCHA d8001c fff;chMIL 14306b fff;chLCN d8001c fff;chWAT f7d117 222;chDER fff 222;chBRC d8001c fff;chBUR 6c1d45 99d6ea;chPNE fff 14306b;grPAO 0a7a3c fff;grOLY d8001c fff;grAEK f7d117 222;grPAOK 222 fff;grOFI 222 fff;grARI f7d117 222;grKIF 1a4fb4 fff;grKAL 222 fff;grPAN f7d117 1a4fb4;grIRAK 1a4fb4 fff;grLEV 0a7a3c 1a4fb4;grAST f7d117 1a4fb4;grATRO 1a4fb4 fff;grVOL d8001c 1a4fb4;saHIL 1a4fb4 fff;saNSR f7d117 1a4fb4;saQAD d8001c f7d117;saAHL 0a8a4a fff;saITT f7d117 222;saSHA fff 222;saNEOM 1a4fb4 7ab8e6;saKHO d8001c 1a4fb4;saETT 0a8a4a d8001c;saDIR 7a263a f7d117;saKHA f7d117 0a8a4a;saFAY f58220 1a4fb4;saALF 7a1f3d fff;saHAZ d8001c f7d117;saRIY 222 d8001c;saTAA f7d117 1a4fb4;saFAT 1a4fb4 0a8a4a;saABH 1a4fb4 fff;ueFER 0a7a3c fff;ueSLZ fff d8001c;uePLZ d8001c 1a4fb4;ueLEV 1a4fb4 fff;ueDZG 1a4fb4 fff;ueTOR 1a4fb4 7a1f3d;ueNKC f7d117 1a4fb4;ueOMON 0a7a3c fff;ueJAG f7d117 d8001c;ueLECH 1a4fb4 fff;ueSPP 7a1f3d fff;ueSTG 222 fff;ueLSK f7d117 222;ueHBE d8001c fff;ueARA f7d117 1a4fb4;ckCAS fff 222;ikVER 14306b f7d117;fkLEI 1a4fb4 fff`.split(';').map(x=>[x.slice(0,x.indexOf(' ')),x.slice(x.indexOf(' ')+1)]));
// aynı ad iki takıma düşerse hiçbiri kullanılmaz
function dizin(lg){const d=new Map(),ekle=(ad,k)=>{const s=sade(ad);if(s)d.set(s,d.has(s)&&d.get(s)!==k?null:k)};
  for(const[k,t]of Object.entries({...V.T,...Object.fromEntries(Object.entries(Y.takim).map(([k,v])=>[k,[v.ad]]))})){if(KUP[lg]?!KUP[lg].includes(lig(k)):lg==='cl'?!['cl','en','es','it','de','fr','nl','pt','be','sc','tr'].includes(lig(k)):lig(k)!==lg)continue;[t[0],...(ES[k]||[])].forEach(a=>ekle(a,k))}return d}
const uyari=[],uyar=x=>{if(!uyari.includes(x))uyari.push(x)},gor=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,'');
async function al(url){for(let i=0;;i++)try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Object.assign(Error('HTTP '+r.status+' '+(await r.text()).slice(0,120)),{son:r.status>=400&&r.status<500&&r.status!==429});return await r.json()}catch(e){if(i>1||e.son)throw e;await new Promise(z=>setTimeout(z,3000*(i+1)))}}
// önce bütün aralık tek istekte istenir; kaynak kabul etmezse gün gün alınır
let gunluk=false;
async function maclar(yol,ileri){const u=`https://site.api.espn.com/apis/site/v2/sports/${yol}/scoreboard?dates=`;
  if(!gunluk)try{return(await al(u+gor(now-GERI*GUN)+'-'+gor(now+ileri*GUN)+'&limit=300')).events||[]}catch(e){if(!e.son)throw e;gunluk=true;console.log('::notice::Toplu istek kabul edilmedi, gün gün alınıyor: '+e.message.replace(/\s+/g,' '))}
  const g=Array.from({length:ileri+GERI+1},(_,i)=>gor(now+(i-GERI)*GUN)),o=new Map();let hatali=0,son;
  for(let i=0;i<g.length;i+=9)for(const x of await Promise.allSettled(g.slice(i,i+9).map(d=>al(u+d))))if(x.status==='fulfilled')for(const e of x.value.events||[])o.set(e.id??o.size,e);else{hatali++;son=x.reason}
  if(hatali===g.length)throw son;if(hatali)uyar(`${yol}: ${hatali} günün maçları alınamadı`);return[...o.values()]}
const satirlar=x=>[...(x?.standings?.entries||[]),...(x?.children||[]).flatMap(satirlar)];
const Y={takim:{},sonuc:{},puan:{},cl:{},ue:{},gol:{},not:{},mac:[],ist:{},kod:{},gm:{}};let calisan=0;
for(const[lg,yol]of Object.entries(LIG))try{
  const D=dizin(lg),ileri=ABD.includes(lg)?14:30,bul=t=>{for(const a of[t.displayName,t.shortDisplayName,t.name]){const k=D.get(sade(a));if(k)return k}if(lg==='cl'&&yeniCl(t)||YENI.includes(lg)&&ekleT(t))return D.get(sade(t.displayName));eslesmez.add(t.displayName);return null},eslesmez=new Set(),bekle={},
  ekleT=t=>{const k=lg+String(t.abbreviation||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^..[A-Z0-9]{2,5}$/.test(k)||V.T[k]||Y.takim[k]||/TBD|Winner|Loser/i.test(t.displayName))return false;
    const ad=t.displayName.length>18&&t.shortDisplayName?t.shortDisplayName.trim():t.displayName,z=(x,y)=>{x=String(x||'').toLowerCase();x=/^[0-9a-f]{6}$/.test(x)?x:y;return({'0000fa':'1a4fb4','0000d4':'1a4fb4','0000bb':'1a4fb4','0000dd':'1a4fb4','0000ff':'1a4fb4','000099':'14306b','ffff00':'f7d117','000000':'222222'})[x]||x};
    let a=z(t.color,'222222'),b=z(t.alternateColor,'ffffff');if(a===b)b=a==='ffffff'?'222222':'ffffff';Y.takim[k]={ad,renk:KITS[k]||a+' '+b};D.set(sade(t.displayName),k);return true},
  // Şampiyonlar Ligi'nde veri.js'te olmayan takım, rengi ve puanı kaynakta varsa eklenir
  yeniCl=t=>{const s=bekle[t.displayName],k='cl'+String(t.abbreviation||'').toUpperCase(),c=String(t.color||'').toLowerCase(),c2=String(t.alternateColor||'ffffff').toLowerCase();
    if(!s||!/^cl[A-Z0-9]{2,5}$/.test(k)||V.T[k]||Y.takim[k]||!/^[0-9a-f]{6}$/.test(c)||!/^[0-9a-f]{6}$/.test(c2))return false;
    Y.takim[k]={ad:t.shortDisplayName||t.displayName,renk:c+' '+(c2===c?'ffffff':c2)};Y.cl[k]=s;D.set(sade(t.displayName),k);eslesmez.delete(t.displayName);return true};
  // PUAN DURUMU
  let np=0;
  if(!V.KUP.includes(lg))try{const S=satirlar(await al(`https://site.api.espn.com/apis/v2/sports/${yol}/standings`)).map(e=>{const s=Object.fromEntries((e.stats||[]).map(q=>[q.name,q.value])),n=(...a)=>{for(const k of a)if(Number.isFinite(s[k]))return s[k];return null};
      return{ad:e.team.displayName,k:bul(e.team),n:n('gamesPlayed'),g:n('wins'),b:lg==='nb'?0:lg==='nh'?n('otLosses','overtimeLosses'):n('ties')??0,m:n('losses'),p:n('points'),r:n('rank'),a:n('pointsFor'),y:n('pointsAgainst'),oa:n('avgPointsFor'),oy:n('avgPointsAgainst')}}).filter(s=>{if(lg==='cl'&&!s.k&&s.r!==null&&s.p!==null&&s.g*3+s.b===s.p)bekle[s.ad]=[s.r,s.p,s.g,s.b,s.m];return s.k&&s.g!==null&&s.m!==null&&s.b!==null});
    if(ABD.includes(lg)){const o=s=>{const t=s.g+s.m+s.b;return t?(s.g+(lg==='nf'?s.b/2:0))/t:0};S.sort((a,b)=>o(b)-o(a)||b.g-a.g);
      S.forEach((s,i)=>{Y.puan[s.k]=[i+1,0,s.g,s.b,s.m];const t=s.g+s.m;if(lg==='nb'&&t&&s.oa&&s.oy)Y.gol[s.k]=[t,Math.round(s.oa*t),Math.round(s.oy*t)]})}
    else for(const s of S){if(s.p===null||s.r===null)continue;
      // puan silme cezası olan ligde puan galibiyetten hesaplanandan az olabilir; Şampiyonlar Ligi'nde olmaz
      if(lg==='cl'||lg==='ue'){if(s.g*3+s.b===s.p)Y[lg][s.k]=[s.r,s.p,s.g,s.b,s.m]}else{Y.puan[s.k]=[s.r,s.p,s.g,s.b,s.m];if(s.n&&s.a!==null&&s.y!==null)Y.gol[s.k]=[s.n,s.a,s.y]}}
    np=S.length}catch(e){uyar(`${lg}: puan durumu alınamadı (${e.message})`)}
  // MAÇLAR
  const E=await maclar(yol,ileri);let ns=0,nm=0;
  // güç modelinin geçmişi (gecmis.json) için biten bütün maçlar
  Y.gm[lg]=E.flatMap(e=>{const c=e.competitions?.[0],q=c?.status?.type,C=['home','away'].map(h=>c?.competitors?.find(x=>x.homeAway===h));if(!q?.completed||C.some(x=>!x?.team)||e.season?.type===1&&ABD.includes(lg)||/POSTP|CANCEL|ABAND|FORF/.test(q.name))return[];
    const st=n=>C.map(x=>{const v=x.statistics?.find(z=>z.name===n)?.displayValue;return v==null||v===''?null:+v});return[[+e.id,new Date(c.date||e.date).toISOString().slice(0,16),+C[0].team.id,+C[1].team.id,+C[0].score,+C[1].score,q.name.replace('STATUS_',''),c.neutralSite?1:0,...(ABD.includes(lg)?[]:[...st('totalShots'),...st('shotsOnTarget')])]]});
  for(const e of E){const c=e.competitions?.[0],q=c?.status?.type||e.status?.type;if(!c||!q||e.season?.type===1)continue;
    const H=c.competitors?.find(x=>x.homeAway==='home'),A=c.competitors?.find(x=>x.homeAway==='away');if(!H?.team||!A?.team||/\bTBD\b/i.test(H.team.displayName+' '+A.team.displayName))continue;
    const h=bul(H.team),a=bul(A.team),t=+new Date(c.date||e.date);if(!h||!a||!t)continue;
    const v=V.M.find(m=>m[1]===lg&&m[2]===h&&m[3]===a&&(d=>d<3*GUN&&!(d>20*36e5&&(q.completed||+new Date(m[4])<now)))(Math.abs(new Date(m[4])-t))); // aynı iki takım 2 gün arayla yeniden oynayabilir
    if(v)Y.kod[v[0]]=e.id;
    if(q.completed){if(!v||V.R[v[0]]||now<+new Date(v[4])+90*6e4)continue;const s=[H.score,A.score].map(Number);
      // futbolda yalnızca normal sürede biten maç; uzatmalı eleme maçının 90 dakika skoru burada yoktur
      if(!s.every(Number.isInteger)||/POSTPONED|CANCEL|ABANDON|FORFEIT/.test(q.name)||(!ABD.includes(lg)&&q.name!=='STATUS_FULL_TIME')){uyar(`${lg}: sonuç yazılmadı ${v[0]} (${q.name})`);continue}
      if(s[0]===s[1]&&['nb','nh'].includes(lg)){uyar(`${lg}: berabere skor yazılmadı ${v[0]}`);continue}
      Y.sonuc[v[0]]=s;ns++;continue}
    if(q.state!=='pre'||t<now||t>now+ileri*GUN||/POSTPONED|CANCEL/.test(q.name)||c.timeValid===false)continue;
    // hazır ihtimali olan eski kayıtta ihtimal korunur, yalnızca saat yenilenir
    const p=v&&v[6]===0&&!v[7]?v[5]:null,hesap=ABD.includes(lg)||V.KUP.includes(lg)&&[h,a].some(k=>V.G[k]||Y.gol[k])||!V.KUP.includes(lg)&&(lg==='cl'||lg==='ue'?[h,a].every(k=>Y[lg][k]||(lg==='cl'?V.CLS:V.UES)[k]):[h,a].every(k=>Y.gol[k]||V.G[k]));
    if(lg==='cl'&&![h,a].every(k=>Y.cl[k]||V.CLS[k]))continue;
    if(!p&&!hesap)continue;
    if(!p&&!ABD.includes(lg)&&!V.NT[lg])Y.not[lg]=lg==='cl'?'Yeni eklenen maçların ihtimalleri puanlardan hesaplanan kaba tahmindir.':'Yeni eklenen maçların ihtimalleri takımların gollerinden hesaplandı.';
    const st=c.venue;Y.mac.push({lg,h,a,t:new Date(t).toISOString().slice(0,16)+'Z',...(p?{p}:{}),e:e.id,yol,ki:[+H.team.id,+A.team.id,c.neutralSite?1:0],v:st?[st.fullName||'',st.address?.city||'',st.address?.country||(ABD.includes(lg)?'USA':''),st.indoor?1:0]:null});nm++}
  // KORNER VE KART: biten her futbol maçından [gün, ev, dep, korner, sarı, kırmızı, faul (ev,dep), skor]; kupalar dışında
  if(yol.startsWith('soccer/')&&!V.KUP.includes(lg)){const I=Y.ist[lg]={};for(const e of E){const c=e.competitions?.[0];if(!c?.status?.type?.completed||!/FULL_TIME|FINAL/.test(c.status.type.name))continue;
    const C=['home','away'].map(y=>c.competitors?.find(x=>x.homeAway===y)),K=C.map(x=>x?.team&&[x.team.displayName,x.team.shortDisplayName,x.team.name].map(a=>D.get(sade(a))).find(Boolean)||null);if(C.some(x=>!x?.team)||!K[0]&&!K[1])continue;
    const st=n=>C.map(x=>{const v=x.statistics?.find(q=>q.name===n)?.displayValue;return v==null||v===''?null:+v}),kart=n=>C.map(x=>(c.details||[]).filter(d=>d[n]&&String(d.team?.id)===String(x.team.id)).length),ko=st('wonCorners'),fa=st('foulsCommitted');
    if(!ko.every(Number.isInteger)||!fa.every(Number.isInteger)||ko[0]+ko[1]+fa[0]+fa[1]===0)continue;
    I[e.id]=[new Date(c.date||e.date).toISOString().slice(0,10),...K,...ko,...kart('yellowCard'),...kart('redCard'),...fa,+C[0].score,+C[1].score]}}
  if(eslesmez.size)uyar(`${lg}: eşleşmeyen takım: ${[...eslesmez].join(', ')}`);
  calisan++;console.log(`::notice::${lg}: ${E.length} kayıt, ${ns} sonuç, ${nm} yaklaşan maç, ${np} takımın puanı`)
}catch(e){uyar(`${lg}: alınamadı (${e.message})`)}
for(const m of V.M)if(LIG[m[1]]&&+new Date(m[4])<now-6*36e5&&!V.R[m[0]]&&!Y.sonuc[m[0]])uyar('sonucu bulunamadı: '+m[0]);
if(uyari.length)console.log('::warning::'+uyari.join(' | '));
if(!calisan){console.error('Hiçbir lig alınamadı');process.exit(1)}
writeFileSync(cikti,JSON.stringify(Y));
