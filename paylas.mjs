// Günde iki kez en çok 3 tahmin listesini kanala gönderir, biten listelerin sonucunu yazar.
// Gizli anahtar GitHub Secrets'tan okunur, dosyaya yazılmaz. Deneme: node paylas.mjs --dene [tarih]
import {EK,VOL,SPO} from './ligler.mjs';
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal,tuttu} from './hesap.mjs';
import {sec,BUYUK,BILINEN} from './secim.mjs';
const DENE=process.argv.includes('--dene'),tar=process.argv.find(x=>/^20\d\d-/.test(x)),now=tar?+new Date(tar):Date.now();
const V=oku(),YAY=JSON.parse(readFileSync('yayin.js','utf8').replace(/^[\s\S]*?window\.YAY=/,'').replace(/;\s*$/,'')),M=maclar(V),T=V.T,by=Object.fromEntries(M.map(m=>[m.id,m])),ayar=k=>readFileSync('ayar.js','utf8').match(new RegExp(k+":'([^']*)'"))?.[1]||'',bot=ayar('bot'),kanal='@'+ayar('kanal');
if(!DENE&&kanal==='@'){console.log('Kanal adı ayar.js içinde yok, gönderim yapılmadı');process.exit()}
const D='gonderilen.json',K=existsSync(D)?JSON.parse(readFileSync(D,'utf8')):[];
const tr=(t,o)=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',...o}),gun=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const carp=l=>l.reduce((x,o)=>x*o.p,1),yuz=v=>'%'+(v<.1?(v*100).toLocaleString('tr-TR',{maximumFractionDigits:1}):Math.min(99,Math.round(v*100)));
const ne=(m,k)=>/^[UA]\d/.test(k)?`${k.slice(1).replace('.',',')} sayı ${k[0]==='U'?'üstü':'altı'}`:k==='ust'?'3 ya da daha çok gol':k==='kg'?'iki takım da gol atar':/^d/.test(k)?T[k==='d0'?m.h:m.a][0]+' yenilmez':/^[oa]\d/.test(k)?(k[0]==='o'?`en az ${+k[1]+1} gol`:`en çok ${k[1]} gol`):T[k==='0'?m.h:m.a][0]+' kazanır';
// X'te hazır metinle açılan gönderi; 280 karakteri aşarsa son satırlar kısalır (simge ve bağlantı X sayımına göre)
const xUz=s=>[...new Intl.Segmenter().segment(s.replace(/t\.me\/\S+/g,'x'.repeat(23)))].reduce((n,g)=>n+(/\p{Extended_Pictographic}|\p{RI}/u.test(g.segment)?2:g.segment.length),0),ETI={tr:'SüperLig',cl:'ŞampiyonlarLigi',ue:'AvrupaLigi',en:'PremierLeague',es:'LaLiga',it:'SerieA',de:'Bundesliga',fr:'Ligue1',ck:'CopaDelRey',fk:'FACup',lk:'CarabaoCup',ik:'CoppaItalia',ch:'EFLChampionship',nl:'Eredivisie',pt:'LigaPortugal',be:'JupilerProLeague',sc:'SPFL',gr:'SuperLeagueGreece',sa:'SaudiProLeague',nb:'NBA',el:'EuroLeague',nf:'NFL',nh:'NHL',...Object.fromEntries(Object.entries(EK).map(([k,v])=>[k,v[3]])),...Object.fromEntries(Object.entries(VOL).map(([k,v])=>[k,v[2]]))},xBag=(satir,lg=[])=>{const son=[`📲 t.me/${ayar('kanal')}`,'🔞 Tahmindir, bahis tavsiyesi değildir.'],l=[...satir];let n=0;while(l.length>3&&xUz([...l,'',...son].join('\n'))>280){if(n)l.pop();l.pop();n++;l.push(`➕ ${n} tahmin daha kanalda`)}// listedeki liglerin etiketleri, 280 karaktere sığdığı kadar (en çok üç lig)
  let e='';for(const h of['MatchXray',...[...new Set(lg)].slice(0,3).map(k=>ETI[k]).filter(Boolean)]){const y=(e?e+' ':'')+'#'+h;if(xUz([...l,'',...son,'',y].join('\n'))<=280)e=y}
  return'https://x.com/intent/post?text='+encodeURIComponent([...l,'',...son,...(e?['',e]:[])].join('\n'))};
const ALT='18 yaş üstü içindir. xRay tahminidir, kesin değildir. Bahis tavsiyesi değildir.';
// en az 20 dakika sonra başlayan maçlar; yeterli liste çıkmazsa pencere bir gün uzar
// ad, mesajın değil maçların gününden gelir (gün sabah 06.00'da başlar): "Cuma üçlüsü". Maçlar farklı günlerdeyse "xRay üçlüsü"
const AD=l=>{const g=new Set(l.map(o=>gun(by[o.id].t-6*36e5)));if(g.size!==1)return'xRay';const a=tr(by[l[0].id].t-6*36e5,{weekday:'long'});return a}
function listeler(saat){
  // kupaların ihtimali fazla kaba olduğu için kanala girmez
  const w=M.filter(m=>!SPO[m.lg]&&!(V.KUP||[]).includes(m.lg)&&(!EK[m.lg]||V.PZ?.[m.id])&&m.t>now+20*6e4&&m.t<now+saat*36e5&&!V.R[m.id]),used=new Set(K.flatMap(x=>x.l.map(o=>o.id)));
  // sitedeki kuponla aynı kural: bilinen ligler, 2 maç en az 1,50, 3 maç en az 2,00
  const o=[],aday=()=>w.filter(m=>BILINEN.has(m.lg)&&!used.has(m.id)).flatMap(m=>(m.s==='fut'?['0','2','d0','d2','o1','a3']:['0','2']).map(k=>{const p=ihtimal(m,k);return{id:m.id,s:m.s,k,p,q:p+(BUYUK.has(m.lg)?.05:0)}}));
  for(const n of[2,3]){const l=sec(aday(),n)?.map(({id,k,p})=>({id,k,p}));if(l){o.push({ad:AD(l)+(n>2?' üçlüsü':' ikilisi'),l});l.forEach(x=>used.add(x.id))}}
  return o.slice(0,3)}
// Kanalda, sitedeki günün kuponları paylaşılır; ikisi hep aynıdır. Sitede uygun kupon kalmadıysa eski yolla liste kurulur, site onu da gösterir
function siteden(){const G=existsSync('kupon.json')?JSON.parse(readFileSync('kupon.json','utf8')).G||{}:{},g0=t=>new Date(t-3*36e5).toISOString().slice(0,10),used=new Set(K.flatMap(x=>x.l.map(o=>o.id))),n=l=>l.length>2?'üçlüsü':'ikilisi',o=[];
  const ADI={gun:l=>'Günün '+n(l),uc:()=>'Günün üçlüsü',kr2:l=>'Karışık '+(l.length>2?'üçlü':'ikili'),say:()=>'Basketbolda toplam sayı',nba:()=>'NBA gecesi',elk:()=>'EuroLeague gecesi',fvr:()=>'Favoriler',bas:()=>'Basket favorileri',ust:()=>'Bol gol beklenenler',cs:()=>'Yenilmezler',a35:()=>'Az gol beklenenler',vol:()=>'Voleybol favorileri',hok:()=>'Hokey favorileri',ame:()=>'NFL favorileri',srp:()=>'Sürpriz tahminler'};
  for(const g of[g0(now),g0(now+864e5)]){const l=G[g]||[];for(const c of Object.keys(ADI)){if(o.length>2)return o;const x=l.find(x=>x.c===c);if(!x||c==='srp'&&!o.length||!x.l.every(q=>by[q.id]&&TOP[by[q.id].s]&&/^([02]|d[02]|[oa]\d|ust|kg|[UA][\d.]+)$/.test(q.k)&&by[q.id].t>now+20*6e4&&!V.R[q.id]&&!used.has(q.id)))continue;o.push({ad:ADI[c](x.l),l:x.l});x.l.forEach(q=>used.add(q.id))}if(o.length)return o}
  return o}

const TOP={fut:'⚽',bas:'🏀',ame:'🏈',hok:'🏒',vol:'🏐'},BAY={tr:'🇹🇷',cl:'⭐',en:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',es:'🇪🇸',it:'🇮🇹',de:'🇩🇪',fr:'🇫🇷',nl:'🇳🇱',pt:'🇵🇹',be:'🇧🇪',sc:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',ue:'🟠',ck:'🇪🇸',fk:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',lk:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',ik:'🇮🇹',ch:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',gr:'🇬🇷',sa:'🇸🇦',nb:'🇺🇸',el:'🇪🇺',nf:'🇺🇸',nh:'🇺🇸',...Object.fromEntries(Object.entries(EK).map(([k,v])=>[k,v[2]])),...Object.fromEntries(Object.entries(VOL).map(([k,v])=>[k,v[1]]))},IK=a=>/üçlü/.test(a)?'🔥':/gol/.test(a)?'🥅':/sayı/.test(a)?'📊':/Sürpriz/.test(a)?'💥':'⚡',cubuk=v=>{const n=Math.max(1,Math.round(v*10));return'🟩'.repeat(n)+'⬜'.repeat(10-n)},buyuk=a=>e(a.toLocaleUpperCase('tr'));
let L=siteden();if(!L.length)for(const s of[24,36,48,72]){L=listeler(s);if(L.length>1)break}
const metin=x=>[`${IK(x.ad)} <b>${buyuk(x.ad)}</b> ${IK(x.ad)}`,'',`🎯 ${x.l.length>1?'Hepsinin tutma':'Tutma'} ihtimali: <b>${yuz(carp(x.l))}</b>`,cubuk(carp(x.l)),'',...x.l.flatMap(o=>{const m=by[o.id];return[`${TOP[m.s]} <b>${e(ne(m,o.k))}</b> (%${Math.min(99,Math.round(o.p*100))})`,`🆚 ${e(T[m.h][0])} - ${e(T[m.a][0])}`,`${BAY[m.lg]||V.YB?.[m.lg]||'🏟️'} ${e(V.LG[m.lg])}  ⏰ ${tr(m.t,{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}`,...(YAY[m.lg]&&m.lg!=='nh'?[`📺 ${e(YAY[m.lg][0])}`]:[]),'']}),`🔞 <i>${ALT}</i>`].join('\n');
const xMetin=x=>xBag([`${IK(x.ad)} ${x.ad} | tutma ihtimali ${yuz(carp(x.l))}`,'',...x.l.map(o=>{const m=by[o.id],v=` %${Math.min(99,Math.round(o.p*100))}`;return`${TOP[m.s]} `+(/^d?[02]$/.test(o.k)?ne(m,o.k):`${T[m.h][0]} - ${T[m.a][0]} ${o.k==='ust'?'3+ gol':o.k==='kg'?'karşılıklı gol':ne(m,o.k).replace(' sayı','')}`)+v})],x.l.map(o=>by[o.id].lg)),dugme=(id,x)=>({inline_keyboard:[[{text:'📲 Uygulamada aç',url:`https://t.me/${bot}?startapp=${id}`}],[{text:'🎯 5 maçta xRay\'i geçebilir misin?',url:'https://matchxray.app/yaris/'}],[{text:'𝕏 X\'te paylaş',url:x}]]});
// bütün maçları biten ama sonucu yazılmamış listeler
// son 7 günde bütün maçlar: en yüksek ihtimal verilen sonuç çıktı mı?
function i7S(){const l=V.M.filter(m=>V.R[m[0]]&&+new Date(m[4])>now-7*864e5),b=l.filter(m=>{const r=V.R[m[0]];return m[5].indexOf(Math.max(...m[5]))===(r[0]>r[1]?0:r[0]===r[1]?1:2)}).length;return l.length<20?[]:[`🔬 xRay son 7 günde biten ${l.length} maçın ${b} tanesinde kazananı bildi (%${Math.round(100*b/l.length)}).`]}
const biten=K.filter(x=>!x.b&&x.l.every(o=>V.R[o.id]&&by[o.id])),son=()=>{const t=K.filter(x=>x.b&&!x.hafta),k=t.filter(x=>x.b==='t').length,bek=t.reduce((s,x)=>s+carp(x.l),0);return['🎟️ <b>KUPON SONUÇLARI</b> 🎟️','',...biten.flatMap(x=>[`${x.b==='t'?'🎉':'😔'} <b>${x.ad}</b> (${tr(x.at,{day:'numeric',month:'long'})}): <b>${x.b==='t'?'TUTTU':'yattı'}</b>`,...x.l.map(o=>`${tuttu(V.R[o.id],o.k)?'✅':'❌'} ${TOP[by[o.id].s]} ${e(ne(by[o.id],o.k))}, skor ${V.R[o.id].join('-')}`),'']),`📈 Bugüne kadar ${t.length} kuponun ${k} tanesi tuttu. xRay ${bek.toLocaleString('tr-TR',{maximumFractionDigits:1})} tane bekliyordu.`,...i7S()].join('\n')};
// bağlantı hiç kurulamazsa yeniden dener; istek gönderildikten sonra denemez, aynı mesaj iki kez gitmesin
const dene=async(u,o)=>{for(let i=0;;i++)try{return await fetch(u,o)}catch(e){const c=[e.cause?.code,...(e.cause?.errors||[]).map(x=>x.code)];if(i>4||!c.some(x=>['ETIMEDOUT','ECONNREFUSED','ENETUNREACH','EHOSTUNREACH','ENOTFOUND','EAI_AGAIN','UND_ERR_CONNECT_TIMEOUT'].includes(x)))throw e;console.log('Telegram bağlantısı kurulamadı, yeniden deneniyor');await new Promise(z=>setTimeout(z,5000*(i+1)))}};
// yalnızca bilgi soran istekler her hatada yeniden denenebilir
const okur=async(u,o)=>{for(let i=0;;i++)try{return await dene(u,o)}catch(e){if(i>3)throw e;await new Promise(z=>setTimeout(z,4000*(i+1)))}};
async function api(m,b={}){const r=await(await(/^get/.test(m)?okur:dene)(`https://api.telegram.org/bot${process.env.BOT_TOKEN.trim()}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)})).json();if(!r.ok)throw Error(`Telegram reddetti, ${m}: ${r.description}`);return r.result}
const yolla=async(text,l,xb)=>{const b={chat_id:kanal,text,parse_mode:'HTML',link_preview_options:{is_disabled:true},...(bot?{reply_markup:dugme(l?'m_'+l[0].id:'kup',xb)}:{})};if(DENE)console.log(text+(process.argv.includes('--x')?'\n[X] '+decodeURIComponent(xb.split('text=')[1])+'\n'+xUz(decodeURIComponent(xb.split('text=')[1])):'')+'\n----');else return(await api('sendMessage',b)).message_id},yaz=()=>DENE||writeFileSync(D,JSON.stringify(K,null,1)+'\n');
if(process.argv.includes('--biten')&&!biten.length){console.log('Biten kupon yok');process.exit()}
if(!DENE){if(!process.env.BOT_TOKEN)throw Error('BOT_TOKEN gizli bilgisi girilmemiş');const me=await api('getMe'),u=await api('getChatMember',{chat_id:kanal,user_id:me.id});if(!u.can_post_messages)throw Error('Bot kanalda mesaj gönderme izinli yönetici değil');console.log('Bot:',me.username,'| kanalda yazabilir');if(me.username.toLowerCase()!==bot.toLowerCase())throw Error('Anahtar başka bir bota ait: '+me.username);if(process.env.KONTROL==='true'){console.log('Yalnızca kontrol, mesaj gönderilmedi');process.exit()}}
// daha önce gönderilmiş son listelerin görünümünü yeniler: DUZELT="mesaj,mesaj,mesaj"
if(process.env.DUZELT){const ids=process.env.DUZELT.split(',').map(Number),L=K.slice(-ids.length);for(const[i,x]of L.entries()){await api('editMessageText',{chat_id:kanal,message_id:ids[i],text:metin(x),parse_mode:'HTML',link_preview_options:{is_disabled:true},reply_markup:dugme('m_'+x.l[0].id,xMetin(x))}).catch(h=>{if(!/not modified/.test(h.message))throw h});x.mid=ids[i];console.log('Düzeltildi:',x.ad,ids[i]);yaz()}process.exit()}
if(biten.length){for(const x of biten)x.b=x.l.every(o=>tuttu(V.R[o.id],o.k))?'t':'y';await yolla(son(),null,xBag(['🎟️ Kupon sonuçları','',...biten.map(x=>`${x.b==='t'?'✅':'❌'} ${x.ad}: ${x.b==='t'?'tuttu':'tutmadı'} (ihtimali ${yuz(carp(x.l))})`)],biten.flatMap(x=>x.l.map(o=>by[o.id].lg))));yaz()}
// maç verisi yenilenince yalnızca biten kuponların sonucu yazılır
if(process.argv.includes('--biten'))process.exit();
// pazartesi günü, geçen haftanın karnesi bir kez (en az 20 maç varsa)
const hafta=new Date(now+3*36e5-((new Date(now+3*36e5).getUTCDay()+6)%7+7)*864e5).toISOString().slice(0,10),pzt=new Date(now+3*36e5).getUTCDay()===1;
// haftalık karne yalnızca paylaşılan kuponlardan
if(pzt&&!K.some(x=>x.hafta===hafta)){const gn=t=>tr(t,{day:'numeric',month:'long'}),t0=+new Date(hafta+'T09:00Z'),b0=+new Date(hafta+'T00:00Z')-108e5,W=K.filter(x=>x.b&&!x.hafta&&x.at>=b0&&x.at<b0+7*864e5),n=W.length,b=W.filter(x=>x.b==='t').length;
  if(n>=3){const sr=W.map(x=>`${x.b==='t'?'✅':'❌'} ${x.ad} (${tr(x.at,{day:'numeric',month:'long'})})`);await yolla(['📋 <b>HAFTANIN KUPON KARNESİ</b>',gn(t0)+' - '+gn(t0+6*864e5),'',`🎟️ <b>${n} kuponun ${b} tanesi tuttu</b>`,`xRay ${W.reduce((s,x)=>s+carp(x.l),0).toFixed(1).replace('.',',')} tane bekliyordu.`,'',...sr,'',`🔞 <i>${ALT}</i>`].join('\n'),null,xBag([`📋 Haftanın kupon karnesi: ${n} kuponun ${b} tanesi tuttu`]));K.push({hafta,at:0,l:[],b:'h'});yaz()}}
// zamanlı iş saatler sonra çalışırsa (gece yarısı, öğleden sonra) paylaşım yapılmaz: yalnızca 10-15 ve 22-24 arası
const sa_=+tr(now,{hour:'2-digit',hour12:false})%24;if(process.env.ZAMANLI==='true'&&!(sa_>=10&&sa_<15||sa_>=22)){console.log('Paylaşım saati değil');process.exit()}
const bugun=gun(now),var_=K.filter(x=>now-x.at<8*36e5).length;
// son 8 saatte paylaşım yapıldıysa gönderme (günde iki kez, 12 saat arayla); daha önce paylaşılmış aynı liste tekrar gitmez
const anahtar=l=>l.map(o=>o.id+o.k).sort().join();const eski=new Set(K.map(x=>anahtar(x.l)));
if(!var_)for(const x of L.filter(x=>!eski.has(anahtar(x.l)))){const mid=await yolla(metin(x),x.l,xMetin(x));K.push({gun:bugun,mid,at:now,ad:x.ad,l:x.l.map(o=>({...o,p:+o.p.toFixed(3)}))});yaz()}
console.log(var_?'Son 8 saatte zaten paylaşıldı':`${L.length} liste hazırlandı`,'|',biten.length,'sonuç');
if(M.filter(m=>m.t>now).length<12)console.log('::warning::Yaklaşan maç azaldı, veri.js güncellenmeli');
