// ÇOK DİL. Kaynak metin Türkçedir ve çeviri anahtarı odur (dil/kaynak.json); çeviriler dil/<kod>.json. Ekrana yazılan metin burada çevrilir, sayfa kodu ve tahmin hesabı hiç değişmez
// Sıra: elle seçilen dil, tarayıcı dili, ülke (servis /ulke), İngilizce. Arama motorları sayfayı Türkçe görür. Takım adları çevrilmez
(()=>{const L={tr:['Türkçe','🇹🇷','tr-TR'],en:['English','🇬🇧','en-GB'],de:['Deutsch','🇩🇪','de-DE'],fr:['Français','🇫🇷','fr-FR'],es:['Español','🇪🇸','es-ES'],pt:['Português','🇧🇷','pt-BR'],it:['Italiano','🇮🇹','it-IT'],ar:['العربية','🇸🇦','ar-u-nu-latn']},
  UL={TR:'tr',GB:'en',US:'en',IE:'en',AU:'en',CA:'en',NZ:'en',DE:'de',AT:'de',FR:'fr',ES:'es',MX:'es',AR:'es',CO:'es',CL:'es',PE:'es',BR:'pt',PT:'pt',AO:'pt',IT:'it',SA:'ar',EG:'ar',AE:'ar',QA:'ar',KW:'ar',MA:'ar',DZ:'ar',TN:'ar',IQ:'ar',JO:'ar',LB:'ar'},
  oku=()=>{try{const k=localStorage.getItem('mxdil');return L[k]?k:''}catch(e){return''}},
  tara=()=>{for(const d of navigator.languages||[navigator.language||'']){const k=String(d).slice(0,2).toLowerCase();if(L[k])return k}return''},
  bot=/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)&&!window.__dilsinav;
const KDK={en:' (W)',de:' (F)',fr:' (F)',es:' (F)',pt:' (F)',it:' (F)',ar:' (سيدات)'};/* kadın takımı işareti, kadin.js */
let D=null,P=[],B=new Map,U=new Map,k='tr';
const kac=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),
  hazir=j=>{D=j;B=new Map;tarih();P=Object.keys(j).filter(s=>/\{\d/.test(s)).map(s=>{const n=[];return{r:new RegExp('^'+s.split(/(\{\d+\})/).map(x=>/^\{\d+\}$/.test(x)?(n.push(+x.slice(1,-1)),'(.+?)'):kac(x)).join('')+'$'),n,s,u:s.replace(/\{\d+\}/g,'').length,b:s.split('{')[0]}}).sort((a,b)=>b.u-a.u);
    // lig adlarındaki ülkeler: tarayıcının kendi ülke adları
    U=new Map;try{const a=new Intl.DisplayNames(['tr'],{type:'region'}),b=new Intl.DisplayNames([k],{type:'region'});for(let i=65;i<91;i++)for(let q=65;q<91;q++){const c=String.fromCharCode(i,q),x=a.of(c);if(x&&x!==c&&!/Bilinmeyen/.test(x))U.set(x,b.of(c))}U.set('Güney Kore',b.of('KR'));U.set('ABD',b.of('US'));U.set('Britanya',b.of('GB'));const AD={en:['England','Scotland','Wales'],de:['England','Schottland','Wales'],fr:['Angleterre','Écosse','Galles'],it:['Inghilterra','Scozia','Galles'],es:['Inglaterra','Escocia','Gales'],pt:['Inglaterra','Escócia','Gales'],ar:['إنجلترا','اسكتلندا','ويلز']}[k];['İngiltere','İskoçya','Galler'].forEach((x,i)=>U.set(x,AD[i]))}catch(e){}},
  // ay ve gün adları: Türkçe yazılan tarihler sayının yanında ya da tek başına durur
  TAR=new Map,tarih=()=>{TAR.clear();const f=(l,o,t)=>new Date(t).toLocaleDateString(l,{timeZone:'UTC',...o}).replace(/\.$/,'');for(let i=0;i<12;i++)for(const m of['long','short']){const t=Date.UTC(2026,i,15);TAR.set(f('tr-TR',{month:m},t),f(L[k][2],{month:m},t))}for(let i=0;i<7;i++)for(const w of['long','short']){const t=Date.UTC(2026,5,1+i);TAR.set(f('tr-TR',{weekday:w},t),f(L[k][2],{weekday:w},t))}},
  gunA=s=>s.replace(/(\d{1,2} )(Oca(?:k)?|Şub(?:at)?|Mar(?:t)?|Nis(?:an)?|May(?:ıs)?|Haz(?:iran)?|Tem(?:muz)?|Ağu(?:stos)?|Eyl(?:ül)?|Eki(?:m)?|Kas(?:ım)?|Ara(?:lık)?)(?![\p{L}])/gu,(_,a,b)=>a+(TAR.get(b)||b)).replace(/^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar|Pzt|Sal|Çar|Per|Cum|Cmt|Paz)(?=$| \d)|(?<=\d \p{L}+ )(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar|Pzt|Sal|Çar|Per|Cum|Cmt|Paz)$/gu,x=>TAR.get(x)||x),
  SOZ=['Kadınlar','Erkekler','Voleybol','Basketbol','Buz Hokeyi','Hentbol','Dostluk maçları','Süper Lig','Premier Lig','Ligi','Kupası','Lig'],
  // sayı biçimi: %68 -> 68%, 1,57 -> 1.57
  sayi=s=>s.replace(/%(\d+)-%?(\d+)/g,'$1-$2%').replace(/%(\d+(?:[.,]\d+)?)/g,'$1%').replace(/(\d),(\d)/g,k==='en'||k==='ar'?'$1.$2':'$1,$2'),
  ara=(s,d)=>{let v=D[s];if(v!=null)return v;{const b=s[0].toLocaleUpperCase('tr')+s.slice(1);if(b!==s&&(v=D[b])!=null&&s.length>3)return v[0].toLowerCase()+v.slice(1)}const nk=s.includes(' · ');
    // yer tutucuya giren parça takım adı ya da sayıdır: büyük harf, rakam ya da işaretle başlar
    for(const p of P){if(p.b&&!s.startsWith(p.b)||s.length<p.u||nk&&!p.s.includes(' · '))continue;const m=p.r.exec(s);if(!m||m.slice(1).some(x=>!/^[\p{Lu}\d+−%“"(-]/u.test(x)||/ (ve|yenilmez|kazanır|gol) /.test(x+' ')||/[^.\d]\. /.test(x)||!nk&&x.includes(' · ')))continue;if(p.u<4&&!/\d/.test(m[1]))continue;const o=[];p.n.forEach((n,i)=>o[n]=d<3?cev(m[i+1],d+1):m[i+1]);return D[p.s].replace(/\{(\d+)\}/g,(_,n)=>o[n])}
    {const q=s.split(/(?<=[^\d.]\.) (?=\p{Lu})/u);if(q.length>1){const y=q.map(x=>ara_(x,d+1));if(y.some((x,i)=>x!==q[i]))return y.join(' ')}}
    if(s.includes(' ve ')){const q=s.split(' ve '),y=q.map(x=>ara_(x,d+1));if(y.every((x,i)=>x!==q[i]))return y.join(' '+D.ve+' ')}
    for(const a of[' · ',' + ',': ',', ',' - ']){if(!s.includes(a))continue;const q=s.split(a),y=q.map(x=>ara_(x,d+1));if(y.some((x,i)=>x!==q[i]))return y.join(a)}
    // lig adı: [bayrak] ülke + sözler
    const g=/^([\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0060}-\u{E007F}]+|[^\p{L}\d]+)?\s*(.+)$/u.exec(s);if(g){let x=g[2],w=0;for(const[a,b]of U)if(x===a||x.startsWith(a+' ')){x=b+x.slice(a.length);w=1;break}if(g[1]&&/\p{Extended_Pictographic}|\p{RI}/u.test(g[1]))w=1;if(w)for(const z of SOZ)if(D[z])x=x.replace(new RegExp('(^|\\s)'+z+'(?=\\s|$)'),'$1'+D[z]);if(w)return(g[1]?g[1].trim()+' ':'')+x}
    return null},
  ara_=(s,d)=>d>3||!s?s:ara(s,d)??s,
  cev=(s,d=0)=>{if(!D||!/\p{L}|%|\d,\d/u.test(s))return s;let v=B.get(s);if(v==null){v=ara(s,d);if(v==null)v=s;v=sayi(gunA(v)).replace(/(\d)[ \u00a0]%/g,'$1%').replace(/ \(K\)/g,KDK[k]||' (W)');if(B.size>6000)B.clear();B.set(s,v)}return v},
  // düğüm -> [özgün metin, yazılan çeviri]
  W=new WeakMap,AT=['aria-label','placeholder','title'],atla=e=>!e||e.closest?.('script,style,svg text,[translate=no],textarea'),
  metin=n=>{const x=n.nodeValue,w=W.get(n);if(w&&w[1]===x&&w[2]===k)return;const o=w&&w[1]===x?w[0]:x;if(!o.trim()||atla(n.parentElement))return;let y=o;if(D){const t=o.replace(/\s+/g,' ').trim(),c=cev(t);if(c!==t)y=o.slice(0,o.length-o.trimStart().length)+c+o.slice(o.trimEnd().length)}W.set(n,[o,y,k]);if(y!==x)n.nodeValue=y},
  ozel=e=>{for(const a of AT){const x=e.getAttribute?.(a);if(!x)continue;const w=W.get(e)||{},q=w[a],o=q&&q[1]===x?q[0]:x,y=D?cev(o.trim()):o;w[a]=[o,y];W.set(e,w);if(y!==x)e.setAttribute(a,y)}},
  gez=r=>{if(r.nodeType===3){metin(r);return}if(r.nodeType!==1)return;ozel(r);const w=document.createTreeWalker(r,5);let n;while(n=w.nextNode())n.nodeType===3?metin(n):ozel(n)};
let G=null;const izle=()=>{if(G||!D)return;G=new MutationObserver(l=>{for(const m of l)if(m.type==='characterData')metin(m.target);else if(m.type==='attributes')ozel(m.target);else for(const n of m.addedNodes)gez(n)});G.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT})},
  yaz=()=>{const h=document.documentElement;h.lang=k;h.dir=k==='ar'?'rtl':'ltr';window.DIL.k=k;window.DIL.loc=L[k][2];if(document.body){gez(document.body);izle()}},
  sec=async(y,kay=1)=>{if(!L[y])return;if(y!=='tr'){const r=await fetch(`/dil/${y}.json?v=14`);if(!r.ok)throw Error('dil '+r.status);const j=await r.json(),q=await fetch('/ceviri.json?z='+Math.floor(Date.now()/18e5)).then(r=>r.ok?r.json():null).catch(()=>null);/* sonradan yazılan maç notları (ceviri.mjs) */for(const x of Object.values(q?.C||{}))if(x.c?.[y])j[x.m]=x.c[y];k=y;hazir(j)}else{k='tr';D=null;P=[]}if(kay)try{localStorage.setItem('mxdil',y)}catch(e){}B.clear();yaz();window.MX?.ciz?.()};
window.DIL={L,k,loc:'tr-TR',sec,t:s=>cev(s)};
const bas=async()=>{let y=oku()||(bot?'tr':tara());if(!y)try{const r=await fetch((window.AYAR?.api||'')+'/ulke',{signal:AbortSignal.timeout(1500)}),j=await r.json();y=UL[j.u]||'en'}catch(e){y='en'}if(y!=='tr')await sec(y,0).catch(e=>console.warn('dil yüklenemedi',e))};
bas()})();
