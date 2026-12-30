// MAÇ SOHBETİ. Her maçın kendi odası ve kendi deposu vardır (Oda: Durable Object, adı maç kimliği); bir odanın mesajı başka odada hiç bulunmaz.
// Merkez: hesaplar, cezalar, şikâyetler, moderasyon kaydı, sayılar. Giriş Telegram hesabıyladır (var olan bot); ayrı üyelik ve parola yoktur.
// Yönetici belirlenene kadar sohbet kapalıdır. Yönetici, bota /yonetici KOD yazan kişidir; burada kodun yalnız özeti (SHA-256) durur
const te=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),hmac=async(k,m)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',te.encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']),te.encode(m))),sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
const esit=(a,b)=>{a=String(a);b=String(b);if(a.length!==b.length)return false;let f=0;for(let i=0;i<a.length;i++)f|=a.charCodeAt(i)^b.charCodeAt(i);return!f},b64=s=>btoa(String.fromCharCode(...te.encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),c64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const DK=6e4,SAAT=36e5,GUN=864e5,YON='b8ede722a68260f2f290d405c03bd1da3f45b7d22f8b26955c4d19c04c291869',gunu=t=>new Date(t+3*SAAT).toISOString().slice(0,10);
// ---- kimlik: imzalı jeton. Kullanıcı numarası Telegram numarasından tek yönlü türetilir, sohbette numara görünmez ----
export const kimNo=async(tg,A)=>'u'+(await hmac(A,'sohbet:'+tg)).slice(0,16);
export async function jeton(tg,A,n=Date.now()){const g=b64(JSON.stringify({u:await kimNo(tg,A),z:n,s:n+90*GUN}));return g+'.'+(await hmac(A,'jeton:'+g)).slice(0,40)}
export async function coz(t,A,n=Date.now()){const[g,i]=String(t||'').split('.');if(!A||!g||!i||t.length>400||!esit(i,(await hmac(A,'jeton:'+g)).slice(0,40)))return null;try{const x=JSON.parse(c64(g));return x.s>n&&/^u[0-9a-f]{16}$/.test(x.u)?x:null}catch(e){return null}}
// ---- metin denetimi ----
export const temizle=(s,n)=>String(s??'').normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,n);
const sade=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[@4]/g,'a').replace(/[0]/g,'o').replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/[$5]/g,'s').replace(/(.)\1{2,}/g,'$1');
const KUFUR=/(^|[^a-z])(amk|aq|amina ?ko\w*|amcik\w*|orospu\w*|oruspu\w*|yarrak\w*|yarak\w*|gavat\w*|kahpe\w*|ibne\w*|pezevenk\w*|gotver\w*|gotun\w*|serefsiz\w*|fuck\w*|bitch\w*|nigger\w*|cunt|whore\w*)(?=$|[^a-z])/;
// ı ile i ayrımı önemli: "sıkışık" küfür değildir
const KUFUR2=/(^|[^a-zı])(am[ıi]n[ıa]?a? ?ko\w*|amına|pi[cç](ler|lik|i)?|sik(tir|er|im|ik|is|ey|tim|erim|eyim)\w*)(?=$|[^a-zı])/;
const REKLAM=/(https?:|www\.|\bt\.me\b|\b[a-z0-9-]{2,}\.(com|net|org|app|bet|xyz|info|club|link|site|online|top|vip|io|me|tr)\b|\bbonus\w*|iban|bahis sitesi|bet ?sitesi|kupon satis|whats ?app|telegram grub|garanti kazan)/,TEL=/(?:\+?\d[\s().-]?){10,}/;
export const denetle=s=>{const x=sade(s);if(KUFUR.test(x)||KUFUR2.test(s.toLocaleLowerCase('tr'))||KUFUR.test(x.replace(/[\s.*_-]+/g,' '))||KUFUR.test(x.replace(/(?<![a-z])([a-z])[\s.*_-]+(?=[a-z](?![a-z]))/g,'$1')))return'Bu mesajda uygun olmayan bir söz var.';if(REKLAM.test(s.toLocaleLowerCase('tr'))||REKLAM.test(x))return'Bağlantı, reklam ve bahis yönlendirmesi yazılamaz.';if(TEL.test(s)&&(s.match(/\d/g)||[]).length>=10)return'Telefon ya da hesap numarası yazılamaz.';if(s.length>12&&s===s.toLocaleUpperCase('tr')&&/\p{Lu}{8}/u.test(s.replace(/\s/g,'')))return'Bütün mesajı büyük harfle yazma.';return''};
export const macNo=m=>/^[A-Za-z0-9][\w.+-]{2,60}$/.test(String(m||''));
const C=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}}),der=(h,s=400)=>C({hata:h},s);

// ---- MERKEZ ----
export class Merkez{
  constructor(c,env){this.env=env;this.c=c;this.dn=new Map;const q=this.q=(s,...a)=>c.storage.sql.exec(s,...a).toArray();
    for(const s of['ky(u TEXT PRIMARY KEY,tg INTEGER,ad TEXT,at INTEGER,n INTEGER DEFAULT 0,b INTEGER DEFAULT 1,mod INTEGER DEFAULT 0,sus INTEGER DEFAULT 0,yas INTEGER DEFAULT 0,cik INTEGER DEFAULT 0,ihl INTEGER DEFAULT 0,ihz INTEGER DEFAULT 0,sb INTEGER DEFAULT 0)','kod(k TEXT PRIMARY KEY,tg INTEGER,ad TEXT,z INTEGER)','eng(u TEXT,e TEXT,PRIMARY KEY(u,e))','sk(m TEXT,i INTEGER,u TEXT,ad TEXT,x TEXT,n INTEGER,ne TEXT,z INTEGER,d INTEGER DEFAULT 0,PRIMARY KEY(m,i))','kyt(z INTEGER,y TEXT,ne TEXT,h TEXT,ac TEXT)','od(m TEXT PRIMARY KEY,n INTEGER,z INTEGER,ad TEXT)','yz(u TEXT,m TEXT,PRIMARY KEY(u,m))','gn(g TEXT,k TEXT,n INTEGER,PRIMARY KEY(g,k))','gu(g TEXT,u TEXT,PRIMARY KEY(g,u))','it(i INTEGER PRIMARY KEY AUTOINCREMENT,u TEXT,ad TEXT,x TEXT,ac TEXT,z INTEGER,d INTEGER DEFAULT 0)'])q('CREATE TABLE IF NOT EXISTS '+s)}
  say(k,n=1){this.q('INSERT INTO gn VALUES(?,?,?) ON CONFLICT(g,k) DO UPDATE SET n=n+?',gunu(Date.now()),k,n,n)}
  k(u){return this.q('SELECT * FROM ky WHERE u=?',u)[0]}
  acik(){return!!this.q('SELECT 1 FROM ky WHERE mod=2 LIMIT 1').length}
  log(y,ne,h,ac=''){this.q('INSERT INTO kyt VALUES(?,?,?,?,?)',Date.now(),y,ne,String(h),String(ac).slice(0,200));this.q('DELETE FROM kyt WHERE z<?',Date.now()-365*GUN)}
  // hız: anahtar başına süre içinde en çok n deneme
  hiz(k,n,s){const z=Date.now(),l=(this.dn.get(k)||[]).filter(t=>z-t<s);if(l.length>=n)return false;l.push(z);this.dn.set(k,l);if(this.dn.size>5e3)this.dn.clear();return true}
  durum(k,n=Date.now()){return!k?'yok':k.yas?'yasak':k.sus>n?'sus':''}
  gor(k){return{u:k.u,ad:k.ad,mod:k.mod,bil:k.b,sus:k.sus>Date.now()?k.sus:0,yas:k.yas,eng:this.q('SELECT e FROM eng WHERE u=?',k.u).map(x=>x.e)}}
  async bagla(tg,ad){const u=await kimNo(tg,this.env.BOT_TOKEN),e=this.k(u);let a=temizle(ad,20)||'Taraftar';if(denetle(a))a='Taraftar';if(!e){this.q('INSERT INTO ky(u,tg,ad,at) VALUES(?,?,?,?)',u,tg,a,Date.now());this.say('yeni')}return u}
  // yeni itiraz ve bildirilen mesaj yöneticilere Telegram'dan haber verilir
  yonetici(t){for(const q of this.q('SELECT tg FROM ky WHERE mod=2 AND tg IS NOT NULL'))this.c.waitUntil?.(this.mesaj(q.tg,t+'\n\nPanel: https://matchxray.app/yonetim/'))}
  async mesaj(tg,t){try{await fetch(`https://api.telegram.org/bot${this.env.BOT_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:tg,text:t})})}catch(e){}}
  async fetch(r){const y=new URL(r.url).pathname,x=JSON.parse(await r.text()||'{}'),n=Date.now();try{return await this.is(y,x,n)}catch(e){this.say('hata');throw e}}
  async is(y,x,n){
    if(y==='/durum')return C({acik:this.acik()?1:0});
    // günlük rapor kaydı (rapor.js): son 70 gün durur, yöneticiye Telegram'dan gider
    if(y.startsWith('/rapor')){this.q('CREATE TABLE IF NOT EXISTS rp(g TEXT PRIMARY KEY,z INTEGER,j TEXT,t TEXT,gn INTEGER)');
      if(y==='/rapor/var'){const v=this.q('SELECT z FROM rp WHERE g=?',x.g)[0];return C({z:v?.z||0})}
      if(y==='/rapor/son')return C({l:this.q('SELECT g,z,t,gn FROM rp ORDER BY g DESC LIMIT 14').map(v=>({...v,t:JSON.parse(v.t)}))});
      if(y==='/rapor/oku')return C({l:this.q('SELECT j FROM rp ORDER BY g DESC LIMIT 60').map(v=>JSON.parse(v.j))});
      if(y==='/rapor/sohbet'){const s=k=>this.q('SELECT n FROM gn WHERE g=? AND k=?',x.g,k)[0]?.n||0;return C({mesaj:s('mesaj'),hata:s('hata'),sikayet:s('sikayet'),engellenen:s('engellenen'),aktif:this.q('SELECT COUNT(*) n FROM gu WHERE g=?',x.g)[0].n})}
      if(y==='/rapor/yaz'){const ali=this.q('SELECT tg FROM ky WHERE mod=2 AND tg IS NOT NULL');this.q('INSERT INTO rp VALUES(?,?,?,?,?) ON CONFLICT(g) DO UPDATE SET z=excluded.z,j=excluded.j,t=excluded.t,gn=excluded.gn',x.r.g,n,JSON.stringify(x.r),JSON.stringify(x.t),ali.length);this.q('DELETE FROM rp WHERE g<?',gunu(n-70*GUN));for(const q of ali)for(const t of x.t)await this.mesaj(q.tg,t.slice(0,4000));return C({giden:ali.length})}}
    // bottan gelir: giriş kodu üretilir ve kişiye Telegram'da yazılır
    if(y==='/botkod'){if(!this.hiz('b'+x.tg,5,10*DK))return C({hiz:1});this.q('DELETE FROM kod WHERE z<? OR tg=?',n-5*DK,x.tg);const k=String(crypto.getRandomValues(new Uint32Array(1))[0]%9e5+1e5);if(this.q('SELECT 1 FROM kod WHERE k=?',k).length)return C({hiz:1});this.q('INSERT INTO kod VALUES(?,?,?,?)',k,x.tg,String(x.ad||''),n);return C({k})}
    if(y==='/yonetici'){if(!this.hiz('y'+x.tg,5,SAAT)||this.acik()||!esit(await sha(String(x.k||'')),YON))return C({});const u=await this.bagla(x.tg,x.ad);this.q('UPDATE ky SET mod=2 WHERE u=?',u);this.log(u,'yönetici oldu',u);return C({tamam:1})}
    if(y==='/telsil'){const u=await kimNo(x.tg,this.env.BOT_TOKEN);await this.hesapSil(u);return C({})}
    if(y==='/giris'){let tg=x.tg,ad=x.ad;if(!tg){if(!this.hiz('g'+x.ip,8,10*DK)||!this.hiz('gt',300,10*DK))return der('Çok deneme yapıldı, 10 dakika sonra tekrar dene.',429);const k=this.q('SELECT * FROM kod WHERE k=? AND z>?',String(x.k||''),n-5*DK)[0];if(!k)return der('Kod yanlış ya da süresi doldu.');this.q('DELETE FROM kod WHERE k=?',k.k);tg=k.tg;ad=k.ad}
      const u=await this.bagla(tg,ad),k=this.k(u);if(k.yas)return der('Bu hesap sohbetten uzaklaştırıldı.',403);return C({j:await jeton(tg,this.env.BOT_TOKEN,n),ben:this.gor(k)})}
    // odadan: jeton doğrulama ve sayaçlar
    if(y==='/kimlik'){const j=await coz(x.j,this.env.BOT_TOKEN),k=j&&this.k(j.u);return C(k&&j.z>=k.cik?{ben:this.gor(k)}:{})}
    if(y==='/yazdi'){const k=this.k(x.u);if(!k)return C({h:'yok'});const g=gunu(n),b=this.q('SELECT n FROM gn WHERE g=? AND k=?',g,'k:'+x.u)[0]?.n||0;if(b>=300)return C({h:'Bugünlük mesaj sınırına ulaştın.'});this.q('UPDATE ky SET n=n+1 WHERE u=?',x.u);this.say('k:'+x.u);this.say('mesaj');this.q('INSERT OR IGNORE INTO gu VALUES(?,?)',g,x.u);this.q('INSERT OR IGNORE INTO yz VALUES(?,?)',x.u,x.m);this.q('INSERT INTO od VALUES(?,1,?,?) ON CONFLICT(m) DO UPDATE SET n=n+1,z=excluded.z',x.m,n,temizle(x.ad,90));if(b===0){this.q("DELETE FROM gn WHERE k LIKE 'k:%' AND g<?",g);this.q('DELETE FROM gu WHERE g<?',gunu(n-60*GUN));this.q('DELETE FROM gn WHERE g<?',gunu(n-120*GUN))}
      for(const h of(x.hedef||[]).slice(0,4)){const e=this.k(h);if(!e||h===x.u||!e.b||e.yas||n-e.sb<5*DK||this.q('SELECT 1 FROM eng WHERE u=? AND e=?',h,x.u).length)continue;this.q('UPDATE ky SET sb=? WHERE u=?',n,h);this.c.waitUntil?.(this.mesaj(e.tg,`💬 ${k.ad} maç sohbetinde sana yazdı${x.ad?`: ${x.ad}`:''}\n\nhttps://matchxray.app/#m_${x.m}\nBu bildirimleri sohbetteki profilinden kapatabilirsin.`))}return C({})}
    // otomatik denetime takılan mesaj: tekrarlanınca süreli susturma
    if(y==='/ihlal'){const k=this.k(x.u);if(!k)return C({});const s=n-k.ihz<GUN?k.ihl+1:1;this.q('UPDATE ky SET ihl=?,ihz=? WHERE u=?',s,n,x.u);this.say('engellenen');const sr=s>=10?GUN:s>=5?SAAT:0;if(sr){this.q('UPDATE ky SET sus=? WHERE u=?',n+sr,x.u);this.log('otomatik','susturuldu '+(sr/SAAT)+' saat',x.u,s+' ihlal')}return C({sus:sr?n+sr:0})}
    if(y==='/sikayet'){this.q('INSERT INTO sk VALUES(?,?,?,?,?,?,?,?,0) ON CONFLICT(m,i) DO UPDATE SET n=excluded.n,ne=excluded.ne,z=excluded.z,d=CASE d WHEN 2 THEN 2 ELSE 0 END',x.m,x.i,x.u,x.ad,x.x,x.n,x.ne,n);this.say('sikayet');if(x.n===1||x.n===3)this.yonetici(`🚩 Sohbette bildirilen mesaj${x.n===3?' gizlendi':''}: ${x.ad}\nMesaj: ${String(x.x).slice(0,200)}\nNeden: ${x.ne}`);return C({})}
    // kişinin kendi işlemleri
    const j=await coz(x.j,this.env.BOT_TOKEN),b=j&&this.k(j.u);if(!b||j.z<b.cik)return der('Yeniden giriş yap.',401);
    if(y==='/ben')return C({ben:this.gor(b),n:b.n});
    if(y==='/ad'){const a=temizle(x.ad,20).replace(/\n/g,' ');if([...a].length<2)return der('Ad en az 2 harf olmalı.');if(denetle(a)||/matchxray|xray|moderat|yönetic|yonetic|admin/i.test(a)&&!b.mod)return der('Bu ad kullanılamaz.');if(!this.hiz('a'+b.u,3,SAAT))return der('Adını saatte en çok 3 kez değiştirebilirsin.',429);this.q('UPDATE ky SET ad=? WHERE u=?',a,b.u);return C({ben:this.gor(this.k(b.u))})}
    if(y==='/bildirim'){this.q('UPDATE ky SET b=? WHERE u=?',x.a?1:0,b.u);return C({ben:this.gor(this.k(b.u))})}
    if(y==='/engel'){if(!/^u[0-9a-f]{16}$/.test(x.e)||x.e===b.u)return der('Olmadı.');if(x.a)this.q('INSERT OR IGNORE INTO eng VALUES(?,?)',b.u,x.e);else this.q('DELETE FROM eng WHERE u=? AND e=?',b.u,x.e);return C({ben:this.gor(this.k(b.u))})}
    if(y==='/profil'){const k=this.k(x.e);return k?C({ad:k.ad,at:gunu(k.at),n:k.n,mod:k.mod?1:0}):der('Hesap yok.',404)}
    if(y==='/itiraz'){if(!this.hiz('i'+b.u,3,GUN))return der('Günde en çok 3 itiraz gönderebilirsin.',429);const t=temizle(x.x,500),a=temizle(x.ac,300);if(!t&&!a)return der('İtirazını yaz.');this.q('INSERT INTO it(u,ad,x,ac,z) VALUES(?,?,?,?,?)',b.u,b.ad,t,a,n);this.yonetici(`⚖️ Sohbette yeni itiraz: ${b.ad}${t?`\nMesaj: ${t.slice(0,200)}`:''}${a?`\nAçıklama: ${a.slice(0,200)}`:''}`);return C({})}
    if(y==='/cikis'){this.q('UPDATE ky SET cik=? WHERE u=?',n,b.u);return C({})}
    if(y==='/hesapsil'){await this.hesapSil(b.u);return C({})}
    // moderasyon
    if(!b.mod)return der('Yetkin yok.',403);
    if(y==='/mod/liste'){const g=gunu(n),s=(k,d=g)=>this.q('SELECT n FROM gn WHERE g=? AND k=?',d,k)[0]?.n||0,t=q=>this.q(q)[0].n;return C({mod:b.mod,oda:t('SELECT COUNT(*) n FROM od'),uye:t('SELECT COUNT(*) n FROM ky'),aktif:this.q('SELECT COUNT(*) n FROM gu WHERE g=?',g)[0].n,mesaj:s('mesaj'),engellenen:s('engellenen'),hata:s('hata'),yeni:s('yeni'),
      gunler:Array.from({length:30},(_,i)=>{const d=gunu(n-i*GUN);return[d,s('mesaj',d),this.q('SELECT COUNT(*) n FROM gu WHERE g=?',d)[0].n,s('sikayet',d),s('engellenen',d),s('yeni',d)]}),donen:this.q('SELECT COUNT(*) n FROM(SELECT u FROM gu WHERE g>? GROUP BY u HAVING COUNT(*)>1)',gunu(n-30*GUN))[0].n,
      enCok:this.q('SELECT m,n,ad,z FROM od ORDER BY n DESC LIMIT 10'),sikayet:this.q('SELECT * FROM sk WHERE d=0 ORDER BY n DESC,z DESC LIMIT 50'),itiraz:this.q('SELECT * FROM it WHERE d=0 ORDER BY z DESC LIMIT 50'),yasak:this.q('SELECT u,ad FROM ky WHERE yas=1 LIMIT 100'),susan:this.q('SELECT u,ad,sus FROM ky WHERE sus>? LIMIT 100',n),kayit:this.q('SELECT * FROM kyt ORDER BY z DESC LIMIT 60')})}
    if(y==='/mod/kisi'){const h=this.k(x.u);if(!h||h.mod>=b.mod&&h.u!==b.u)return der('Bu kişiye işlem yapamazsın.');const is=x.is;if(is==='sus')this.q('UPDATE ky SET sus=? WHERE u=?',n+Math.min(30*24,Math.max(1,+x.s||1))*SAAT,h.u);else if(is==='ac')this.q('UPDATE ky SET sus=0,yas=0,ihl=0 WHERE u=?',h.u);else if(is==='yasak')this.q('UPDATE ky SET yas=1 WHERE u=?',h.u);else if((is==='mod'||is==='modal')&&b.mod===2)this.q('UPDATE ky SET mod=? WHERE u=?',is==='mod'?1:0,h.u);else return der('Bilinmeyen işlem.');this.log(b.u,is+(is==='sus'?' '+x.s+' saat':''),h.u,x.ac||h.ad);return C({})}
    if(y==='/mod/kapat'){if(x.it)this.q('UPDATE it SET d=1 WHERE i=?',x.it);else this.q('UPDATE sk SET d=? WHERE m=? AND i=?',x.d===2?2:1,x.m,x.i);this.log(b.u,x.it?'itiraz kapandı':x.d===2?'şikâyet yersiz':'mesaj kaldırıldı',x.it||x.m+'#'+x.i,x.ac||'');return C({})}
    return der('Yok.',404)}
  async hesapSil(u){if(!this.k(u))return;const y=this.q('SELECT m FROM yz WHERE u=?',u);for(const s of['ky','eng','yz','gu','it'])this.q(`DELETE FROM ${s} WHERE u=?`,u);this.q('DELETE FROM eng WHERE e=?',u);this.q('DELETE FROM sk WHERE u=?',u);for(const x of y.slice(0,300))await this.env.ODA.get(this.env.ODA.idFromName(x.m)).fetch('https://o/hesapsil',{method:'POST',body:JSON.stringify({u})}).catch(()=>{})}
}

// ---- ODA: bir maç, bir oda ----
const SAYFA=40,SURE=5*DK;
export class Oda{
  constructor(c,env){this.c=c;this.env=env;this.kr=false;this.sn=0;c.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('p','P'))}
  // tablolar ilk mesajla kurulur: yalnız okunan maçlar depoda yer tutmaz
  q(s,...a){return this.c.storage.sql.exec(s,...a).toArray()}
  kur(yaz){if(this.kr)return true;const v=this.q("SELECT name FROM sqlite_master WHERE name='ms'").length;if(!v&&!yaz)return false;if(!v){this.q('CREATE TABLE ms(i INTEGER PRIMARY KEY AUTOINCREMENT,c TEXT UNIQUE,u TEXT,ad TEXT,m TEXT,y INTEGER,th TEXT,z INTEGER,d INTEGER DEFAULT 0,s INTEGER DEFAULT 0,b INTEGER DEFAULT 0,sk INTEGER DEFAULT 0)');this.q('CREATE INDEX ms_u ON ms(u,z)');this.q('CREATE TABLE bg(i INTEGER,u TEXT,PRIMARY KEY(i,u))');this.q('CREATE TABLE sk(i INTEGER,u TEXT,n TEXT,PRIMARY KEY(i,u))');this.c.storage.setAlarm(Date.now()+90*GUN)}return this.kr=true}
  // son mesajdan 90 gün sonra oda boşaltılır
  async alarm(){if(!this.kur())return;const s=this.q('SELECT MAX(z) z FROM ms')[0]?.z||0;if(Date.now()-s<90*GUN-DK)return this.c.storage.setAlarm(s+90*GUN);this.kr=false;await this.c.storage.deleteAll()}
  ver(r){const o={i:r.i,u:r.u,ad:r.ad,z:r.z,b:r.b};if(r.s){o.s=r.s;o.m='';return o}o.m=r.m;if(r.th)o.th=r.th;if(r.d)o.d=1;if(r.y){const y=this.q('SELECT i,ad,m,s FROM ms WHERE i=?',r.y)[0];if(y)o.y={i:y.i,ad:y.ad,m:y.s?'':y.m.slice(0,90)}}return o}
  liste(once){if(!this.kur())return{l:[],d:0};const l=this.q('SELECT * FROM ms WHERE i<? ORDER BY i DESC LIMIT ?',once||9e15,SAYFA+1);return{l:l.slice(0,SAYFA).reverse().map(r=>this.ver(r)),d:l.length>SAYFA?1:0}}
  herkese(o,h=''){const s=JSON.stringify(o);for(const w of this.c.getWebSockets())if(w!==h)try{w.send(s)}catch(e){}}
  kac(){return this.c.getWebSockets().length}
  nabiz(cik=0){const n=Date.now();if(n-this.sn<4e3)return;this.sn=n;this.herkese({t:'n',n:Math.max(0,this.kac()-cik)})}
  mrk(y,o){return this.env.MERKEZ.get(this.env.MERKEZ.idFromName('merkez')).fetch('https://m'+y,{method:'POST',body:JSON.stringify(o)}).then(r=>r.json())}
  async fetch(r){const u=new URL(r.url);
    if(u.pathname==='/hesapsil'){const x=await r.json();if(this.kur()){for(const m of this.q('SELECT i FROM ms WHERE u=?',x.u)){this.q("UPDATE ms SET m='',ad='Silinen hesap',u='',th='',s=1 WHERE i=?",m.i);this.herkese({t:'g',m:this.ver(this.q('SELECT * FROM ms WHERE i=?',m.i)[0])})}this.q('DELETE FROM bg WHERE u=?',x.u);this.q('DELETE FROM sk WHERE u=?',x.u)}return C({})}
    if(u.pathname==='/modsil'){const x=await r.json();if(this.kur()){this.q('UPDATE ms SET s=? WHERE i=?',x.geri?0:2,x.i);const m=this.q('SELECT * FROM ms WHERE i=?',x.i)[0];if(m)this.herkese({t:'g',m:this.ver(m)})}return C({})}
    if(u.pathname==='/oku')return C({...this.liste(+u.searchParams.get('o')||0),n:this.kac()});
    if(r.headers.get('upgrade')!=='websocket')return der('WebSocket gerekir.',426);if(this.kac()>=800)return der('Oda çok kalabalık.',503);
    const p=new WebSocketPair,m=u.searchParams.get('m');this.c.acceptWebSocket(p[1]);p[1].serializeAttachment({m,mz:temizle(u.searchParams.get('ad'),90)});p[1].send(JSON.stringify({t:'ilk',...this.liste(0),n:this.kac()}));this.nabiz();return new Response(null,{status:101,webSocket:p[0]})}
  async webSocketClose(w){try{w.close()}catch(e){}this.nabiz(1)}
  async webSocketError(){this.nabiz(1)}
  async webSocketMessage(w,s){if(typeof s!=='string'||s.length>4096)return;let x;try{x=JSON.parse(s)}catch(e){return}if(!x||typeof x!=='object')return;const A=w.deserializeAttachment()||{},n=Date.now(),yaz=o=>{try{w.send(JSON.stringify(o))}catch(e){}},hata=(h,ek={})=>yaz({t:'h',c:x.c,h,...ek});
    // bağlantı başına saniyede en çok birkaç istek
    this.hz??=new WeakMap;const hl=(this.hz.get(w)||[]).filter(t=>n-t<1e4);if(hl.length>=25)return;hl.push(n);this.hz.set(w,hl);
    try{
      if(x.t==='eski')return yaz({t:'eski',...this.liste(+x.o||0)});
      if(x.t==='ben'){const k=await this.mrk('/kimlik',{j:x.j});if(!k.ben)return yaz({t:'ben',ben:null});A.j=x.j;A.ben={...k.ben,eng:0};A.kz=n;w.serializeAttachment(A);return yaz({t:'ben',ben:k.ben})}
      if(!A.ben)return hata('Mesaj yazmak için giriş yap.',{g:1});
      // yetki en geç bir dakikada bir merkezden yeniden doğrulanır: ceza hemen işler
      if(n-A.kz>DK||x.t==='yaz'&&n-A.kz>15e3){const k=await this.mrk('/kimlik',{j:A.j});if(!k.ben){A.ben=null;w.serializeAttachment(A);yaz({t:'ben',ben:null});return hata('Yeniden giriş yap.',{g:1})}A.ben={...k.ben,eng:0};A.kz=n;w.serializeAttachment(A)}
      const B=A.ben,bul=i=>this.kur()?this.q('SELECT * FROM ms WHERE i=?',+i||0)[0]:null,gun=i=>{const m=bul(i);if(m)this.herkese({t:'g',m:this.ver(m)})};
      if(B.yas)return hata('Bu hesap sohbetten uzaklaştırıldı.');if(B.sus>n&&['yaz','duzelt'].includes(x.t))return hata('Şu an susturuldun. Biteceği saat: '+new Date(B.sus).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}),{it:1});
      if(x.t==='yaz'){const m=temizle(x.m,500),c=B.u+':'+String(x.c||'').slice(0,40),th=['0','1','2'].includes(String(x.th))?String(x.th):'';if(!m&&!th)return;if(!/^u[0-9a-f]{16}:[\w-]{6,40}$/.test(c))return;this.kur(1);
        // aynı mesaj yeniden gönderilirse (bağlantı kopması) ikinci kez yazılmaz
        const e=this.q('SELECT * FROM ms WHERE c=?',c)[0];if(e)return yaz({t:'m',m:this.ver(e),c:x.c});
        const L=this.q('SELECT m,z FROM ms WHERE u=? ORDER BY i DESC LIMIT 8',B.u);if(L[0]&&n-L[0].z<1500||L.length===8&&n-L[7].z<DK)return hata('Biraz yavaş, birkaç saniye sonra tekrar dene.');if(m.length>3&&L.some(q=>q.m===m&&n-q.z<10*DK))return hata('Aynı mesajı tekrar gönderemezsin.');
        const d=m&&denetle(m);if(d){const k=await this.mrk('/ihlal',{u:B.u});if(k.sus){B.sus=k.sus;w.serializeAttachment(A)}return hata(d,{it:1,m})}
        const y=x.y?bul(x.y):null,izin=await this.mrk('/yazdi',{u:B.u,m:A.m,ad:A.mz,hedef:[...new Set([...(y&&!y.s?[y.u]:[]),...[...m.matchAll(/@([^\s@]{2,20})/g)].slice(0,3).map(q=>this.q("SELECT u FROM ms WHERE replace(ad,' ','_')=? AND u<>'' ORDER BY i DESC LIMIT 1",q[1])[0]?.u).filter(Boolean)])]});if(izin.h)return hata(izin.h);
        // merkez beklenirken aynı istek ikinci kez gelmiş olabilir
        const v=this.q('SELECT * FROM ms WHERE c=?',c)[0];if(v)return yaz({t:'m',m:this.ver(v),c:x.c});
        this.q('INSERT INTO ms(c,u,ad,m,y,th,z) VALUES(?,?,?,?,?,?,?)',c,B.u,B.ad,m,y&&!y.s?y.i:0,th,n);const r=this.ver(this.q('SELECT * FROM ms WHERE c=?',c)[0]);if(B.mod)r.md=1;yaz({t:'m',m:r,c:x.c});return this.herkese({t:'m',m:r},w)}
      if(x.t==='begen'){const m=bul(x.i);if(!m||m.s)return;const v=this.q('SELECT 1 FROM bg WHERE i=? AND u=?',m.i,B.u).length;if(v)this.q('DELETE FROM bg WHERE i=? AND u=?',m.i,B.u);else this.q('INSERT INTO bg VALUES(?,?)',m.i,B.u);this.q('UPDATE ms SET b=b+? WHERE i=?',v?-1:1,m.i);yaz({t:'bg',i:m.i,a:v?0:1});return gun(m.i)}
      if(x.t==='duzelt'){const m=bul(x.i),y=temizle(x.m,500);if(!m||m.u!==B.u||m.s)return hata('Bu mesaj değiştirilemez.');if(n-m.z>SURE)return hata('Mesaj yalnız ilk 5 dakika içinde değiştirilebilir.');if(!y)return;const d=denetle(y);if(d)return hata(d,{it:1,m:y});this.q('UPDATE ms SET m=?,d=1 WHERE i=?',y,m.i);return gun(m.i)}
      if(x.t==='sil'){const m=bul(x.i);if(!m||m.u!==B.u&&!B.mod)return hata('Bu mesajı silemezsin.');this.q('UPDATE ms SET s=? WHERE i=?',m.u===B.u?1:2,m.i);if(m.u!==B.u)await this.mrk('/mod/kapat',{j:A.j,m:A.m,i:m.i,ac:m.m});return gun(m.i)}
      if(x.t==='sikayet'){const m=bul(x.i);if(!m||m.u===B.u||m.s)return;if(this.q('SELECT 1 FROM sk WHERE i=? AND u=?',m.i,B.u).length)return yaz({t:'ok',h:'Bu mesajı daha önce bildirdin.'});this.q('INSERT INTO sk VALUES(?,?,?)',m.i,B.u,temizle(x.n,40));this.q('UPDATE ms SET sk=sk+1 WHERE i=?',m.i);const k=m.sk+1;
        // üç ayrı kişi bildirince mesaj, moderatör bakana kadar gizlenir
        if(k>=3){this.q('UPDATE ms SET s=3 WHERE i=?',m.i);gun(m.i)}await this.mrk('/sikayet',{m:A.m,i:m.i,u:m.u,ad:m.ad,x:m.m||'Tahmin paylaşımı',n:k,ne:this.q('SELECT DISTINCT n FROM sk WHERE i=?',m.i).map(q=>q.n).join(', ')});return yaz({t:'ok',h:'Bildirimin alındı. Teşekkürler.'})}
    }catch(e){console.log('sohbet '+(e?.message||e));hata('Şu an gönderilemedi, tekrar dene.')}}
}

// ---- dış adresler: /s/... (servis.js çağırır) ----
let DZ=0,DV=null;
export async function sohbet(r,env,u,o,yaz,kim,IZIN){const M=(y,x)=>env.MERKEZ.get(env.MERKEZ.idFromName('merkez')).fetch('https://m'+y,{method:'POST',body:JSON.stringify(x)}),p=u.pathname.slice(2);
  if(!env.MERKEZ||!env.ODA)return yaz({hata:'Sohbet hazır değil.'},503,o);
  if(p==='/durum'){if(!DV||Date.now()-DZ>(DV.acik?3e5:3e4)){DV=await(await M('/durum',{})).json();DZ=Date.now()}return yaz(DV,200,o)}
  if(p==='/rapor')return yaz(await(await M('/rapor/son',{})).json(),200,o);
  if(p==='/oda'){if(!IZIN.includes(o))return yaz({hata:'izin'},403,o);const m=u.searchParams.get('m');if(!macNo(m))return yaz({hata:'maç'},400,o);return env.ODA.get(env.ODA.idFromName(m)).fetch(r)}
  if(r.method!=='POST'||!IZIN.includes(o))return yaz({hata:'izin'},403,o);const g=await r.text();if(g.length>4096)return yaz({hata:'çok büyük'},413,o);let d;try{d=JSON.parse(g||'{}')}catch(e){return yaz({hata:'biçim'},400,o)}
  if(p==='/giris'){const w=await kim(r.headers.get('x-kim'),env.BOT_TOKEN),q=await M('/giris',w?.tg?{tg:w.tg,ad:w.ad}:{k:String(d.k||'').replace(/\D/g,'').slice(0,6),ip:(await sha('ip'+(r.headers.get('cf-connecting-ip')||''))).slice(0,16)});return yaz(await q.json(),q.status,o)}
  if(p==='/mod/mesaj'){const k=await(await M('/kimlik',{j:d.j})).json();if(!k.ben?.mod||!macNo(d.m))return yaz({hata:'Yetkin yok.'},403,o);await env.ODA.get(env.ODA.idFromName(d.m)).fetch('https://o/modsil',{method:'POST',body:JSON.stringify({i:+d.i,geri:d.geri?1:0})});await M('/mod/kapat',{j:d.j,m:d.m,i:+d.i,d:d.geri?2:1});return yaz({},200,o)}
  if(/^\/(ben|ad|bildirim|engel|profil|itiraz|cikis|hesapsil|mod\/liste|mod\/kisi|mod\/kapat)$/.test(p)){const q=await M(p,d);return yaz(await q.json(),q.status,o)}
  return yaz({hata:'Yok.'},404,o)}
