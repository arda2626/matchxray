// MAÇ DOSYASINA GÜNCEL BİLGİ (kullanıcı isteği, 31 Aralık 2026): ESPN'in açık maç özetinden haber başlıkları, ilk 11, sakatlar, önceki karşılaşmalar ve maçın durumu.
// Gemini'nin kendi internet araması ücretsiz kotada kapalıdır (31 Aralık 2026'da denendi: 429); haberini buradan alır. Kaynak cevap vermezse null döner, hiçbir şey uydurulmaz.
import{iyYol}from'../iy.mjs';
const GUN=864e5,sade=s=>String(s||'').toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(fc|sc|cf|afc|fk|sk)\b/g,'').replace(/\s+/g,' ').trim();
export const espnYol=(V,lg)=>lg==='nb'?'basketball/nba':(y=>y?'soccer/'+y:'')(iyYol(V,lg));
const al=async(u,cek)=>{const r=await cek(u,{headers:{'user-agent':'matchxray.app'},signal:AbortSignal.timeout(2e4)});if(!r.ok)throw Error(r.status);return r.json()};
// başlık bu iki takımdan birini anmalı ve son 7 günden olmalı
export const ayikla=(L,adlar,n)=>{const A=adlar.map(sade).filter(x=>x.length>3),g=new Set;return(L||[]).map(a=>({b:String(a.headline||'').slice(0,160),t:Date.parse(a.published||a.lastModified||0)})).filter(a=>a.b&&!/highlights|power rankings|how to watch|odds|best bets/i.test(a.b)&&a.t>n-7*GUN&&a.t<=n+36e5&&A.some(x=>(' '+sade(a.b)+' ').includes(' '+x+' ')||x.split(' ').length>1&&x.split(' ').at(-1).length>4&&(' '+sade(a.b)+' ').includes(' '+x.split(' ').at(-1)+' '))&&!g.has(a.b)&&g.add(a.b)).sort((a,b)=>b.t-a.t).slice(0,8)};
export async function macHaber(V,m,ev,{cek=fetch,n=Date.now()}={}){const y=espnYol(V,m?.[1]);if(!ev||!y)return null;try{const K='https://site.api.espn.com/apis/site/v2/sports/'+y,j=await al(`${K}/summary?event=${ev}`,cek),c=j.header?.competitions?.[0],ad=[V.T[m[2]]?.[0],V.T[m[3]]?.[0]],tk=['home','away'].map(h=>c?.competitors?.find(x=>x.homeAway===h)),H=[...(j.news?.articles||[])];
    for(const t of tk)if(t?.team?.id||t?.id)try{H.push(...((await al(`${K}/news?team=${t.team?.id||t.id}&limit=12`,cek)).articles||[]))}catch{}
    const iki=f=>tk.map((t,i)=>f(t,i)),R=j.rosters||[],kad=iki((_,i)=>{const r=R.find(x=>x.homeAway===(i?'away':'home')),l=(r?.roster||[]).filter(p=>p.starter).map(p=>p.athlete?.displayName).filter(Boolean);return l.length>=5?{dizilis:r.formation||undefined,ilk:l}:null}),
      sak=iki(t=>(j.injuries||[]).find(x=>String(x.team?.id)===String(t?.team?.id||t?.id))?.injuries?.filter(x=>x.athlete&&/out|doubtful|suspen/i.test(x.status||'')).map(x=>x.athlete.displayName)||null),
      onc=(j.seasonseries||[]).flatMap(s=>s.events||[]).concat((j.headToHeadGames||[]).flatMap(s=>s.events||[])).map(e=>{const q=(e.competitors||[]).map(x=>[x.homeAway,x.team?.displayName,x.score]);return q.length===2&&q.every(x=>x[2]!=null&&x[2]!=='')&&Date.parse(e.date)<n-2*36e5?{t:String(e.date).slice(0,10),s:`${q.map(x=>x[1]).join(' - ')} ${q.map(x=>x[2]).join('-')}`}:null}).filter(Boolean).slice(0,6);
    return{at:n,durum:c?.status?.type?.name||'',haber:ayikla(H,ad,n),kadro:kad,sakat:sak,once:onc}}catch(e){return null}}
// ERTELENDİ mi (oynanmayacak maç)
export const oynanmaz=d=>/POSTPONED|CANCELED|CANCELLED|ABANDONED|FORFEIT/.test(d||'');
