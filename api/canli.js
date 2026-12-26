// CANLI SKOR (AllSports API, api.market). Anahtar bu dosyada yazmaz; GitHub'daki gizli bilgiden imzalı olarak gelir, dışarıya hiç verilmez.
// Yalnızca siteye bakan biri varken ya da dakikada bir kontrol sırasında sorulur. Günlük sınır aşılınca durur, site ücretsiz kaynaklarla sürer.
const TABAN='https://prod.api.market/api/v1/recodex/allsportsapi/api/',SINIR=40000,YOL={fut:'',bas:'basketball/',vol:'volleyball/',hok:'ice-hockey/',hen:'handball/',ame:'american-football/',ten:'tennis/'},SURE={fut:3,bas:3.5,vol:3.5,hok:3.5,hen:2.5,ame:4.5};
const SPOR={'🏀':'bas','🏐':'vol','🏒':'hok','🤾':'hen','🏈':'ame'},ANA={nb:'bas',el:'bas',gl:'bas',bl:'bas',nf:'ame',nh:'hok'};
export const sporu=(V,lg)=>{const s=V.SM?.[lg];return ANA[lg]||(s?SPOR[s]||'':/^v[a-z]$/.test(lg)&&['va','vb','vc','vl','vd','vf','vm','vn','vg','vh','vi','vj'].includes(lg)?'vol':['ta','tw','xu'].includes(lg)?'':'fut')};
// AD EŞLEŞTİRME: iki listede takım adları biraz farklı yazılır. Aynı saatte başlayan maçlarda iki takımın da adı benzemeli; yaş grubu ve kadın takımı karışmaz
const sade=s=>String(s||'').toLowerCase().replace(/ı/g,'i').replace(/ø/g,'o').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),
  BOS=new Set(['fc','cf','sc','ac','as','fk','sk','bk','if','cd','club','de','the','kf','afc','bc','kk','team','women','kadin','kadinlar','w']),soz=s=>sade(s).split(' ').filter(x=>x&&!BOS.has(x)),
  cift=s=>{const o=new Map;for(let i=0;i<s.length-1;i++){const k=s.slice(i,i+2);o.set(k,(o.get(k)||0)+1)}return o},dice=(a,b)=>{if(a===b)return 1;if(a.length<2||b.length<2)return 0;const A=cift(a),B=cift(b);let n=0;for(const[k,v]of A)n+=Math.min(v,B.get(k)||0);return 2*n/(a.length+b.length-2)},
  yas=s=>/\b(?:u|under ?)(\d\d)\b/.exec(sade(s))?.[1]||(/\b(ii|b|reserves?|rezerv)$/.test(sade(s))?'b':'');
export const benzer=(a,b)=>{const A=soz(a),B=soz(b);if(!A.length||!B.length)return 0;const[k,u]=A.length<=B.length?[A,B]:[B,A],n=k.filter(x=>x.length>2&&u.some(y=>dice(x,y)>=.75||x.length>3&&y.startsWith(x)||y.length>3&&x.startsWith(y))).length;return Math.max(dice(A.join(''),B.join('')),n===k.length?.92:n/k.length*.75)};
export const puan=(e,h,a)=>{const g=(t,x)=>yas(t.name)!==yas(x)?0:Math.max(benzer(t.name,x),t.shortName?benzer(t.shortName,x):0),p=g(e.homeTeam,h),q=g(e.awayTeam,a);return Math.min(p,q)>=.45&&p+q>=1.15?p+q:0};
// maçın kısaltılmışı: [ev, dep, durum kodu, bölüm skorları, saat, kırmızılar, tenis puanı]
export const kisalt=(e,s)=>{const H=e.homeScore||{},A=e.awayScore||{},o=[];for(let i=1;i<8;i++)if(H['period'+i]!=null&&A['period'+i]!=null)o.push([H['period'+i],A['period'+i]]);const t=e.time||{};
  return{s:[H.current??0,A.current??0],c:e.status?.code||0,o,...(s==='fut'?{b:t.currentPeriodStartTimestamp||0,i:t.initial||0,k:[e.homeRedCards||0,e.awayRedCards||0]}:t.played!=null?{y:t.played,l:t.periodLength||600,r:t.clockRunning?t.playedLastUpdatedTimestamp||0:0}:{}),...(H.point!=null&&A.point!=null?{p:[String(H.point),String(A.point)]}:{})}};
export class Canli{
  constructor(K){this.K=K;this.z=0;this.L={};this.T=[];this.D=new Map;this.tz=0;K.q('CREATE TABLE IF NOT EXISTS asm(m TEXT PRIMARY KEY,a INTEGER,s TEXT,c INTEGER,n INTEGER,z INTEGER,t INTEGER)');K.q('CREATE TABLE IF NOT EXISTS asb(m TEXT PRIMARY KEY,v TEXT,t INTEGER)')}
  anahtar(k){this.K.ayar('ask',k);this.K.ayar('asdur',0);this.hata=0}
  // kullanım on soruda bir yazılır; yeniden başlarsa eksik sayılmasın diye on eklenir
  say(){const g=new Date().toISOString().slice(0,10);if(this.g!==g){const[a,b]=String(this.K.ayar('assay')||'').split(':');this.g=g;this.n=a===g?+b+10:0}this.n++;if(this.n%10===1)this.K.ayar('assay',g+':'+this.n);return this.n}
  async sor(y){const k=this.K.ayar('ask'),n=Date.now();if(!k||n<+(this.K.ayar('asdur')||0))return null;if(this.say()>SINIR){const d=new Date;d.setUTCHours(24,0,0,0);this.K.ayar('asdur',+d);return null}
    const r=await fetch(TABAN+y,{headers:{'x-api-market-key':k,accept:'application/json'},signal:AbortSignal.timeout(9e3)});this.hata=r.status===200?0:r.status;if([401,402,403,429].includes(r.status))this.K.ayar('asdur',n+(r.status===429?6e4:6e5));if(r.status!==200)return null;return r.json().catch(()=>null)}
  // günlük hak gece yarısına (UTC) yetsin: kalan hak azsa aralık 9 saniyeden en çok 45 saniyeye uzar
  aralik(){const d=(864e5-Date.now()%864e5)/1e3;return Math.min(45e3,Math.max(9e3,(this.kac||1)*d/Math.max(1,SINIR-(this.g===new Date().toISOString().slice(0,10)?this.n:0))*1e3))}
  async yenile(ten){if(this.is)return this.is;const ar=this.aralik();if(Date.now()-this.z<ar&&(!ten||Date.now()-this.tz<ar))return;return this.is=this.yenile_(ten).catch(h=>console.log('canli '+h)).finally(()=>{this.is=null})}
  async yenile_(ten){const n=Date.now(),V=await this.K.veri();this.z=n;const B=new Set(this.K.q('SELECT m FROM asb').map(r=>r.m)),G={};for(const m of[...V.M,...(V.AZ||[])]){const s=sporu(V,m[1]),t=+new Date(m[4]);if(s&&n>t-3*6e4&&n<t+SURE[s]*36e5&&!B.has(m[0]))(G[s]??=[]).push(m)}
    const E=Object.fromEntries(this.K.q('SELECT m,a,s,c,n,z FROM asm').map(r=>[r.m,r])),Y={};this.kac=Object.keys(G).length+(ten?1:0);if(ten)this.tz=n;
    await Promise.all([...Object.keys(G),...(ten?['ten']:[])].map(async s=>{const j=await this.sor(s==='ten'?'tennis/events/live':YOL[s]+'matches/live').catch(()=>null);if(!Array.isArray(j?.events))return;
      if(s==='ten'){this.T=j.events.filter(e=>e.homeTeam?.name&&e.awayTeam?.name).slice(0,80).map(e=>({a:e.id,h:e.homeTeam.name,d:e.awayTeam.name,t:e.startTimestamp*1e3,...kisalt(e,s)}));this.Tz=n;return}
      const X=new Map(j.events.map(e=>[e.id,e])),dolu=new Set(G[s].map(m=>E[m[0]]?.a).filter(Boolean)),ac=G[s].filter(m=>!E[m[0]]),P=[];
      for(const m of ac){const t=+new Date(m[4]);for(const e of j.events)if(!dolu.has(e.id)&&Math.abs(e.startTimestamp*1e3-t)<=35*6e4){const p=puan(e,V.T[m[2]],V.T[m[3]]);if(p)P.push([p,m,e])}}
      P.sort((a,b)=>b[0]-a[0]);const al=new Set;for(const[p,m,e]of P){if(al.has(m[0])||al.has(e.id)||P.some(q=>q[2]!==e&&q[1]===m&&q[0]>p-.12||q[1]!==m&&q[2]===e&&q[0]>p-.12))continue;al.add(m[0]);al.add(e.id);E[m[0]]={m:m[0],a:e.id,s,c:0,n:0,z:0};this.K.q('INSERT OR REPLACE INTO asm VALUES(?,?,?,0,0,0,?)',m[0],e.id,s,n)}
      for(const m of G[s]){const r=E[m[0]];if(!r)continue;const e=X.get(r.a);if(e){Y[m[0]]=kisalt(e,s);continue}
        // canlı listeden düşen maç: bitti mi diye tek tek sorulur
        const g=this.L[m[0]];if(r.n>=12||n-r.z<(r.n<3?2e4:18e4))continue;this.K.q('UPDATE asm SET n=n+1,z=? WHERE m=?',n,m[0]);const q=(await this.sor(YOL[s]+'match/'+r.a).catch(()=>null))?.event,t=q?.status?.type;if(!q){if(g)Y[m[0]]=g;continue}
        if(t==='finished'||['postponed','canceled','cancelled'].includes(t)){this.K.q('INSERT OR REPLACE INTO asb VALUES(?,?,?)',m[0],JSON.stringify({...kisalt(q,s),e:t==='finished'?1:2}),n)}else if(t==='inprogress')Y[m[0]]=kisalt(q,s)}}));
    this.L=Y;this.o=n;if(n-(this.te||0)>36e5){this.te=n;this.K.q('DELETE FROM asb WHERE t<?',n-36*36e5);this.K.q('DELETE FROM asm WHERE t<?',n-36*36e5)}}
  async cevap(ten){await this.yenile(ten);const n=Date.now();return{z:this.o||0,n:this.n||0,h:this.hata||0,m:{...Object.fromEntries(this.K.q('SELECT m,v FROM asb').map(r=>[r.m,JSON.parse(r.v)])),...(n-(this.o||0)<6e4?this.L:{})},...(ten?{t:n-(this.Tz||0)<6e4?this.T:[]}:{})}}
  // tek maçın istatistikleri. x: bizim maç numaramız ya da listede görünen tenis maçı (t123)
  async detay(x){const j=await this.detay_(x),b=this.L[x]||JSON.parse(this.K.q('SELECT v FROM asb WHERE m=?',x)[0]?.v||'null');return b?{...j,o:b.o,s:b.s}:j}
  async detay_(x){const t=/^t(\d{4,12})$/.exec(x),r=t?this.T.some(q=>q.a===+t[1])&&{a:+t[1],s:'ten'}:this.K.q('SELECT a,s FROM asm WHERE m=?',x)[0];if(!r)return{l:[]};const n=Date.now(),b=this.D.get(x),bit=!t&&this.K.q('SELECT 1 FROM asb WHERE m=?',x).length;if(b&&n-b.t<(bit?18e5:b.l.length?25e3:12e4))return b.p||{l:b.l};
    const c={t:n,l:b?.l||[]};this.D.set(x,c);if(this.D.size>300)this.D.delete(this.D.keys().next().value);
    c.p=this.sor(YOL[r.s]+(r.s==='ten'?'event/':'match/')+r.a+'/statistics').then(j=>{const G=(j?.statistics||[]).find(p=>p.period==='ALL')?.groups||[],g=new Set,l=[];for(const i of G.flatMap(q=>q.statisticsItems||[])){if(g.has(i.name))continue;g.add(i.name);const f=v=>/\((\d+)%\)/.exec(v)?.[1]??String(v??'').replace('%','');l.push([i.name,f(i.home),f(i.away),/%/.test(String(i.home)+i.away)?'%':''])}if(l.length)c.l=l;c.p=null;return{l:c.l}}).catch(()=>{c.p=null;return{l:c.l}});return c.p}
}
