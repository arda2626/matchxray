// TEK SKOR (kullanıcı isteği, 2 Ocak 2027): canlı saha, çeyrek tablosu ve skor sütunu aynı sayıyı yazar. Testi denk.test.mjs
// o: bölüm skorları [[ev, dep]], s: şu anki skor, q: oynanan bölüm (bilinmiyorsa 0). Hangisi ilerideyse o geçer; fark oynanan bölüme yazılır
(()=>{const DENK=(o,s,q=0)=>{o=o.map(x=>x.map(Number));if(!s)return{o,s};s=s.map(Number);const t=[0,1].map(i=>o.reduce((a,x)=>a+x[i],0)),T=t[0]+t[1],S=s[0]+s[1];if(!o.length||T===S&&t[0]===s[0])return{o,s};
  if(T>S)return{o,s:t};const y=o.map(x=>[...x]);if(q===y.length+1)y.push([0,0]);const son=y.at(-1),k=[0,1].map(i=>son[i]+s[i]-t[i]);
  /* büyük fark eksik bölüm demektir, hücre uydurulmaz */if(S-T>12||k[0]<0||k[1]<0)return{o,s};y[y.length-1]=k;return{o:y,s}},
  // SERBEST ATIŞ: L sıralı olaylar. no: kaçıncı atış, kac: kaç atış (kaynak vermiyorsa 0), isa: bu sırada girenler
  ATIS=(L,i)=>{const p=L[i];if(!p?.sa)return null;const ay=x=>x?.sa&&x.ev===p.ev&&x.kim===p.kim&&x.q===p.q&&x.z===p.z;let isa=p.gir?1:0,sira=1;for(let j=i-1,g=0;j>=0&&g<6;j--,g++){const x=L[j];if(!ay(x))continue;if(p.no&&x.no&&x.no>=p.no)break;if(p.no&&x.no&&x.kac!==p.kac)break;sira++;if(x.gir)isa++}return{no:p.no||sira,kac:p.kac||0,isa}},
  ATISY=(a,gir)=>{const ad=a.kac===1?'Serbest atış':a.no+'. serbest atış';return{on:ad,son:`${ad} ${gir?'girdi':'kaçtı'}`,top:a.no===a.kac&&a.kac>1?`${a.isa}/${a.kac} isabet`:''}};
// KAYNAK ÇELİŞKİSİ (2 Ocak 2027: öbür kaynak aynı basketi iki kez saydı, üst skor 76 yazdı; ESPN ve NBA 74'tü). Ölçü ESPN'dir.
// Skor azalmaz: ESPN'in saati öbür kaynağın okunduğu andan 10 oyun saniyesi ileride olduğu halde skoru hâlâ düşükse fark fazladan sayılmıştır ve çıkarılır.
// t: maçın başından beri oynanan saniye. ESPN sonradan o sayıyı eklerse 25 oyun saniyesi içinde fark geri alınır
function SAPMA(sak={}){const K={},al=id=>K[id]??={a:[],e:[],f:[...(sak[id]||[0,0])],z:0,son:null},yaz=(k,i,v)=>{v=Math.max(0,v);if(v>6||v===k.f[i])return;k.f[i]=v;k.z=Date.now()},
  // listenin son kaydı değişmediyse yeni kayıt eklenmez: t, o skorun ilk görüldüğü andır
  ekle=(L,t,s)=>{const q=L.at(-1);if(q&&q.s.join()===s.join())return;L.push({t,s:[...s]});if(L.length>40)L.shift()},
  bak=(k,t,s)=>{for(const i of[0,1]){for(const a of k.a)if(a.t<=t-10&&a.s[i]>s[i])yaz(k,i,Math.max(k.f[i],a.s[i]-s[i]))}},
  geri=(k,t,s)=>{for(const i of[0,1]){if(!k.f[i])continue;const e=k.e.findLast?k.e.findLast(x=>x.t<=t-25):[...k.e].reverse().find(x=>x.t<=t-25);if(e&&e.s[i]>s[i]-k.f[i])yaz(k,i,s[i]-e.s[i])}};
  return{K,espn(id,s,t,ls,son){const k=al(id);s=s.map(Number);if(son){k.son=s;return}if(t==null||!Number.isFinite(t))return;const q=k.e.at(-1);if(q&&t<q.t)return;bak(k,t,s);ekle(k.e,t,s);if(ls?.length)k.ls=ls.map(x=>x.map(Number))},
    obur(id,s,o,t){const k=K[id]||sak[id]&&al(id)||al(id);s=s.map(Number);if(t!=null){ekle(k.a,t,s);geri(k,t,s)}const n=o?.length||0;
      if(k.son)return{s:k.son,o:n&&k.ls?.length===n?k.ls:o,dz:1};if(!k.f[0]&&!k.f[1])return{s,o,dz:Date.now()-k.z<1e4&&k.z>0};
      const e=k.e.at(-1)?.s,y=[0,1].map(i=>Math.max(s[i]-k.f[i],e?.[i]??0));
      /* biten bölümler ESPN'inkiyle, oynanan bölüm kalanla yazılır */let c=o;if(n){c=o.map((x,j)=>j<n-1&&k.ls?.[j]&&j<k.ls.length-1?[...k.ls[j]]:x.map(Number));const u=[0,1].map(i=>y[i]-c.slice(0,-1).reduce((a,x)=>a+x[i],0));if(u[0]>=0&&u[1]>=0)c[n-1]=u}
      return{s:y,o:c,dz:Date.now()-k.z<1e4}},fark:id=>K[id]?.f||[0,0]}}
// öbür kaynağın sayı akışı, ESPN'in olay listesine göre: eşleşen basketin skoru ESPN'den, eşleşmeyen (iki kez yazılmış) basket çıkar
// L: [sayı, saniye, taraf, ad, ev, dep] yeniden eskiye; O: ESPN olayları; sn: olayın saniyesi
const AKIS=(L,O,sn)=>{const P=O.filter(p=>p.gir&&p.s&&p.ev!=null).map(p=>({p,t:sn(p)})),k=new Set;if(!P.length)return L;const ilk=Math.min(...P.map(x=>x.t)),son=Math.max(...P.map(x=>x.t));
  return[...L].reverse().map(q=>{const y=P.find(x=>!k.has(x)&&x.p.ev===!q[2]&&x.p.n===q[0]&&Math.abs(x.t-q[1])<=3);if(y){k.add(y);return[...q.slice(0,4),...y.p.s,...q.slice(6)]}return q[1]>son-3||q[1]<ilk?q:null}).filter(Boolean).reverse()};
const SURE=(q,z,l,uz=300,N=4)=>{const p=String(z??'').split(':').map(Number),k=p.length>1?p[0]*60+p[1]:p[0];return!(q>0)||!Number.isFinite(k)||String(z??'')===''?null:q<=N?(q-1)*l+l-k:N*l+(q-N-1)*uz+uz-k};
if(typeof module!=='undefined')module.exports={DENK,ATIS,ATISY,SAPMA,SURE,AKIS};if(typeof window!=='undefined')Object.assign(window,{DENK,ATIS,ATISY,SURE,AKIS,SAPMA:SAPMA()})})();
