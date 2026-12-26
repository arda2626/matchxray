// "1000'den 1 milyona" bölümü (alt menü). Veri zincir.json'dan gelir (zincir.mjs). Yalnızca puan, para yok
(()=>{const X=window.MX;if(!X)return;const e=X.esc,n0=v=>Math.round(v).toLocaleString('tr-TR'),yz=p=>'%'+Math.min(99,Math.round(p*100));let D=null,yk=null,E=false;
const ad=a=>X.legT({h:0,a:0,...X.MZ.find(m=>m.id===a.id)},a.k),yaz=a=>{const m=X.MZ.find(m=>m.id===a.id);if(m)return ad(a);return a.k==='0'?a.h+' kazanır':a.k==='2'?a.a+' kazanır':a.k==='d0'?a.h+' yenilmez':a.k==='d2'?a.a+' yenilmez':a.k==='o1'?'1,5 gol üstü':a.k==='a3'?'3,5 gol altı':a.k};
const gun=t=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const gun1=t=>{const f=x=>new Date(x).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),n=Date.now(),d=f(t);return d===f(n)?'Bugün':d===f(n+864e5)?'Yarın':d===f(n-864e5)?'Dün':new Date(t).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'long'})};
const satir=(a,i)=>{const s=a.s==='t'?'ok':a.s==='y'?'no':'';return`<li class="${s}"><i>${a.s==='t'?'✓':a.s==='y'?'✗':a.s==='i'?'–':i+1}</i><span><b>${e(yaz(a))}</b><small>${e(a.h)} ${a.r?a.r.join('-'):'-'} ${e(a.a)}, ${gun(a.t)}</small></span><em>${a.s==='t'?n0(a.y)+'<small>Tuttu</small>':a.s==='y'?'1.000<small>Tutmadı</small>':a.s==='i'?'<small>Vazgeçildi</small>':yz(a.p)}</em></li>`};
// PAYLAŞIM KARTI: kaçıncı adım, kaç puan ve maç saati görünür; tahminin kendisi yazmaz, merak eden siteye gelir
const SPA={fut:'Futbol',bas:'Basketbol',vol:'Voleybol',hok:'Hokey',hen:'Hentbol',ten:'Tenis',ame:'NFL',rug:'Rugby'},tg=t=>new Date(t).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'long'});
function durum(){const T=D.T.at(-1),a=T.l.at(-1),b=a&&!a.s?a:null,yan=T.l.some(l=>l.s==='y'),_=0;
  return{T,b,yan,adim:T.l.filter(l=>l.s==='t').length+1,den:D.T.length,p:yan?1000:T.p}}
async function kart(){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),{b,yan,adim,den,p}=durum(),F='Archivo,system-ui,sans-serif';await Promise.all(['600','800'].map(w=>document.fonts?.load(w+' 60px Archivo').catch(()=>{})));
  const lo=await new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src='top.webp'}),
    y_=(t,x,y,s,w=800,r='#fff',al='left',mx)=>{g.textAlign=al;g.fillStyle=r;let z=s;do{g.font=`${w} ${z}px ${F}`;z-=2}while(mx&&g.measureText(t).width>mx&&z>20);g.fillText(t,x,y)},
    gr=(x0,y0,x1,y1,...k)=>{const q=g.createLinearGradient(x0,y0,x1,y1);k.forEach((r,i)=>q.addColorStop(i/(k.length-1),r));return q},isik=(x,y,r,k)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,k);q.addColorStop(1,k.slice(0,7)+'00');g.fillStyle=q;g.fillRect(0,0,W,H)};
  g.fillStyle=gr(0,0,0,H,'#0d1a2b','#080b13','#070910');g.fillRect(0,0,W,H);isik(880,330,620,'#22d3ee4d');isik(120,1000,560,'#2563eb40');
  // ışık huzmeleri
  g.save();g.globalAlpha=.07;g.fillStyle='#fff';for(let i=0;i<9;i++){const a=2.05+i*.17;g.beginPath();g.moveTo(935,330);g.lineTo(935+1500*Math.cos(a),330+1500*Math.sin(a));g.lineTo(935+1500*Math.cos(a+.07),330+1500*Math.sin(a+.07));g.fill()}g.restore();
  if(lo)g.drawImage(lo,64,56,74,74);y_('Match',154,112,50);const mw=g.measureText('Match').width;y_('Xray',154+mw,112,50,800,'#3ddcf5');y_(tg(Date.now()),W-70,110,38,600,'#c9d3e2','right');
  y_('1.000’den',70,236,100);y_('1 milyona',70,338,100,800,'#3ddcf5');y_(`${den}. deneme`,70,404,42,600,'#c9d3e2');
  // merdiven: ortada sıradaki adım
  const n=6,i0=Math.max(1,adim-2),bw=150,dx=38,dy=26,x0=52,yT=i=>930-i*78,alt=1010;
  for(let i=n-1;i>=0;i--){const k=i0+i,x=x0+i*bw,y=yT(i),tt=k<adim,si=k===adim,r=tt?['#2fd07a','#16844a','#0d5a32']:si?['#7deeff','#1fb6d6','#0f6d85']:['#33425a','#1d283a','#141c2a'];
    if(si)isik(x+bw/2,y-40,260,'#3ddcf580');g.globalAlpha=k>adim?1-.13*(k-adim):1;
    g.fillStyle=gr(0,y,0,alt,r[1],'#0b101a');g.fillRect(x,y,bw,alt-y);g.fillStyle=gr(0,y,0,alt,r[2],'#090d15');g.beginPath();g.moveTo(x+bw,y);g.lineTo(x+bw+dx,y-dy);g.lineTo(x+bw+dx,alt-dy);g.lineTo(x+bw,alt);g.fill();
    g.fillStyle=r[0];g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y-dy);g.lineTo(x+bw+dx,y-dy);g.lineTo(x+bw,y);g.fill();
    y_(tt?'✓':String(k),x+bw/2,y+64,tt?54:48,800,si||tt?'#fff':'#8fa0b8','center');g.globalAlpha=1}
  // sıradaki adımın üstünde soru işareti
  {const i=adim-i0,x=x0+i*bw+bw/2+dx/2,y=yT(i)-108;g.shadowColor='#3ddcf5';g.shadowBlur=50;g.fillStyle='#0b1320';g.strokeStyle='#3ddcf5';g.lineWidth=7;g.beginPath();g.arc(x,y,72,0,7);g.fill();g.stroke();g.shadowBlur=0;y_('?',x,y+37,104,800,'#fff','center')}
  // hedef
  {const x=935,y=yT(n-1)-70;g.fillStyle='#ffd24a';g.shadowColor='#ffc83d';g.shadowBlur=45;g.beginPath();g.roundRect(x-92,y-46,184,84,42);g.fill();g.shadowBlur=0;y_('1M',x,y+15,56,800,'#2b1d00','center')}
  // bilgi
  g.fillStyle='#ffffff12';g.beginPath();g.roundRect(56,1036,968,140,34);g.fill();const S=[[`${adim}. adım`,'Sıradaki'],[n0(p),'Şu anki puan'],[b?n0(p/b.p):'?','Tutarsa']];S.forEach(([v,a],i)=>{const x=56+968*(i+.5)/3;y_(a,x,1082,32,600,'#a9b6c9','center');y_(v,x,1145,56,800,i===2?'#5ee69b':'#fff','center',290)});
  y_(b?`${SPA[b.sp]||'Maç'}, ${gun(b.t)}`:'Sıradaki adım birazdan belli oluyor',540,1236,42,600,'#dfe6f1','center',960);
  y_('Tahmin ne? matchxray.app',540,1290,46,800,'#3ddcf5','center');y_('Yalnızca puan, para yok. 18+ Bahis tavsiyesi değildir.',540,1332,26,600,'#8494aa','center');
  return new Promise(r=>c.toBlob(r,'image/png'))}
const pyz=()=>{const{b,adim,den,p}=durum();return`xRay 1.000 puandan 1 milyona çıkmaya çalışıyor.\n\n${den}. deneme, ${adim}. adım. Şu an ${n0(p)} puan.${b?`\nSıradaki maç: ${SPA[b.sp]||'Maç'}, ${gun(b.t)}.`:''}\n\nTahmin ne? matchxray.app/#zin\n\n🔞 Yalnızca puan, bahis tavsiyesi değildir.\n#MatchXray`};
// adımın durumu. Sonuç dosyası gelmeden maç bitmişse sonuç burada da hesaplanır
const tut=(r,k)=>k==='d0'?r[0]>=r[1]:k==='d2'?r[1]>=r[0]:k==='o1'?r[0]+r[1]>1:k==='a3'?r[0]+r[1]<4:+k===(r[0]>r[1]?0:r[0]<r[1]?2:1),
  hal=a=>{const m=X.MZ.find(m=>m.id===a.id),r=a.r||m&&X.rz(m.id);if(a.s)return{h:a.s,r};if(Array.isArray(r))return{h:tut(r,a.k)?'t':'y',r};const c=m&&X.skor(m);if(m&&X.lv(m)&&c)return{h:'c',r:c.s,d:c.d};return{h:Date.now()<a.t?'b':'c',r:null,d:''}},
  HAD={i:['–','Vazgeçildi'],t:['✓','Tuttu'],y:['✗','Tutmadı'],c:['','Oynanıyor'],b:['','Bekliyor']},iki=v=>String(v).padStart(2,'0');
const sayac=t=>{const n=Math.max(0,Math.floor((t-Date.now())/1000)),g=Math.floor(n/86400);return[...(g?[[g,'gün']]:[]),[Math.floor(n%86400/3600),'saat'],[Math.floor(n%3600/60),'dakika'],...(g?[]:[[n%60,'saniye']])].map(([v,a])=>`<span><b>${iki(v)}</b>${a}</span>`).join('')};
// RİSK ANALİZİ: hepsi veriden gelir (zincir.mjs). Çubuk tutmama riskini gösterir
const sv=p=>p>=.88?['d','Düşük risk']:p>=.75?['o','Orta risk']:['y','Yüksek risk'],or_=x=>x[1]?x[0]/x[1]:0;
function riskK(a,h){const s=a.rs;if(!s)return'';const[c,ad_]=sv(a.p),R=Math.max(1,Math.round((1-a.p)*100)),kisa=n=>e(n.length>17?n.split(' ')[0]:n),sat=(ok,t,v)=>`<li class="${ok==null?'':ok?'ok':'dk'}"><i>${ok==null?'•':ok?'✓':'!'}</i><span>${t}</span><b>${v}</b></li>`,F=(x,t)=>x[1]>=3?sat(or_(x)>=.7,t,x.join('/')):'';
  return`<div class="rsk rs-${c}"><div class="rsb"><span>Tutmama riski</span><b>%${R}</b><em>${ad_}</em></div><u><i style="width:${Math.min(100,R*2)}%"></i></u>${s.b?.length?`<p>${s.b.map(([t,p])=>`${e(t)} tutmaz <b>%${s.b.length<2?R:Math.max(1,Math.round(p*100))}</b>`).join('<br>')}</p>`:''}
  <details${ACK.has(a.id)?' open':''} data-rk="${a.id}"><summary>Risk analizini gör</summary><h4>Bu tahmin son maçlarda kaç kez tutardı?</h4><ul>${F(s.f[0],kisa(a.h)+', son maçları')}${F(s.f[1],kisa(a.a)+', son maçları')}${F(s.f[2],kisa(a.h)+', evinde')}${F(s.f[3],kisa(a.a)+', deplasmanda')}${s.h?sat(null,'Aralarındaki maçlar',s.h.join('/')):''}</ul>
  <h4>Diğer kontroller</h4><ul>${s.din?.every(x=>x!=null)?sat(Math.min(...s.din)>2,`Dinlenme: ${kisa(a.h)} ${s.din[0]} gün, ${kisa(a.a)} ${s.din[1]} gün`,''):''}${a.y2?sat(true,'Sakatlık, ceza ve haber araştırması','Geçti'):sat(false,'Haber araştırması','Yapılmadı')}${s.g?sat(null,`Geçmişte buna benzer ${s.g[0]} tahmin`,s.g[1]+' tuttu'):''}${a.y2&&a.sk&&h==='b'?sat(true,'Maç öncesi son kontrol',new Date(a.sk).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'})):''}</ul>${a.y2?'':'<p class="es">Bu adım eski kuralla seçildi. Yeni kuralda haber onayı ve en az 1,25 denk oran şart.</p>'}</details></div>`}
const ACK=new Set;
// xRay'in elemesi: kaç maçtan kaçı kaldı, haber yüzünden kim elendi
const huni=()=>{const H=D.H;if(!H||!H.t)return'';const S=[['Önümüzdeki 30 saatin maçları',H.t],['Bilinen lig, verisi tam',H.b],['Denk oranı 1,25 ve üzeri',H.i],['Son maçları da destekliyor',H.f],['Haber araştırmasını geçti',H.o]];return`<h3>xRay nasıl eliyor?</h3><div class="hu">${S.map(([t,n],i)=>`<div style="--g:${[100,84,68,52,38][i]}%"><i></i><span>${t}</span><b>${n}</b></div>`).join('')}</div>${D.E?.length?`<h3>Güvenmeyip elediği maçlar</h3>${D.E.filter(x=>x.t>Date.now()).map(x=>`<div class="el"><b>${e(x.m)}</b><em>xRay ${yz(x.p)} veriyordu</em><p>${e(x.n)}</p></div>`).join('')}`:''}`};
// zincir buradan nereye gidebilir. Sonraki adımlar seçim kuralının ortalamasıyla (%76-%80 arası, denemede %79) sayılır; adımlar denemedeki gerçek sırasıyla yazılır
const yol_=(p,b)=>{const q=.79,ilk=durum().adim,p0=b?b.p:q,L=[1,3,5,10].map(n=>[n,p/p0/q**(n-1),p0*q**(n-1)]);return`<h3>Üst üste tutarsa</h3><div class="yo">${L.map(([n,v,s])=>`<div><small>${ilk+n-1}. adım</small><b>${n0(v)}</b><em>${yz(s)}</em></div>`).join('')}</div><p class="soft yon">Üstte o adım tutunca ulaşılacak puan, altta oraya kadar hepsinin tutma ihtimali. Sonraki adımların her biri %79 sayıldı.</p>`};
function adimK(a,no,p){const m=X.MZ.find(m=>m.id===a.id),d=hal(a),[im,ad_]=HAD[d.h],for_=k=>m?`<i>${X.shirt(m[k])}</i>`:'';
  return`<div class="za h-${d.h}"${m?` style="${X.duo(m)}"`:''}><div class="zb"><span>${no}. adım</span><em>${im?`<i>${im}</i>`:'<i class="nk"></i>'}${ad_}</em></div>
  <div class="zm"><div>${for_('h')}<small>${e(a.h)}</small></div><div>${d.r?`<strong>${d.r.join('-')}</strong>`:`<strong>${new Date(a.t).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'})}</strong>`}<small>${d.h==='c'&&d.d?e(d.d):`<b class="zgu">${gun1(a.t)}</b>${e(a.lg)}`}</small></div><div>${for_('a')}<small>${e(a.a)}</small></div></div>
  <div class="zq"><small>xRay’in seçimi</small><b>${e(yaz(a))}</b><span>Tutma ihtimali ${yz(a.p)}</span>${a.n?`<p>${e(a.n)}</p>`:''}</div>
  ${riskK(a,d.h)}
  ${d.h==='b'?`<div class="zg"><small>Maçın başlamasına</small><div data-sy="${a.t}">${sayac(a.t)}</div></div>`:''}
  ${d.h==='t'?`<div class="zr tek"><span>Zincir büyüdü<b class="v">${n0(a.y||p/a.p)} puan</b></span></div>`:d.h==='i'?`<div class="zr tek"><span>${e(a.v||'')}<b>Puan değişmedi</b></span></div>`:d.h==='y'?'<div class="zr tek"><span>Bu deneme bitti<b>Zincir 1.000’den yeniden başlıyor</b></span></div>':`<div class="zr"><span>Tutarsa<b>${n0(p/a.p)} puan</b></span><span>Tutmazsa<b>1.000’e döner</b></span></div>`}${m?`<button class="wide" data-m="${a.id}">Maçı aç</button>`:''}</div>`}
// bu denemenin adımları tek bakışta: tutan yeşil tik, sıradaki saat, gelecek adımlar boş
const seri=T=>{const L=T.l,n=Math.max(0,L.length-5),R=L.slice(n).map((a,i)=>[n+i+1,hal(a).h]);while(R.length<7)R.push([R.length+n+1,'']);return`<ol class="zt" aria-label="Bu denemenin adımları">${R.map(([i,h])=>`<li class="${h?'h-'+h:''}"><i>${h==='t'?'✓':h==='y'?'✗':h==='i'?'–':h==='c'?'<u></u>':h==='b'?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>':i}</i><small>${h==='t'?'Tuttu':h==='y'?'Tutmadı':h==='i'?'Vazgeçti':h==='c'?'Canlı':h==='b'?'Bekliyor':''}</small></li>`).join('')}</ol>`};
// "2 oran, 10 gün": 1000 puan, her gün o günün 2 oranlı tahmini, 10 kez üst üste (onkat.mjs)
let OY='zin',KD=null,kt_=0;
const OYS=()=>`<div class="seg oys" role="group" aria-label="Oyun seç"><button data-oy="zin" aria-pressed="${OY==='zin'}">1000 → 1M</button><button data-oy="kat" aria-pressed="${OY==='kat'}">2 oran, 10 gün</button></div>`,
 dnk=p=>(1/p).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2}),
 bacak=o=>{const h=hal({...o,r:o.r});return`<button class="kbc" data-m="${o.id}"><span><b>${e(yazK(o))}</b><small>${e(o.h)} ${h.r?h.r.join('-'):'-'} ${e(o.a)}</small><small>${h.h==='c'?'Canlı'+(h.d?', '+e(h.d):''):e(o.lg)+', '+gun(o.t)}</small>${o.n?`<small class="kbn">${e(o.n)}</small>`:''}</span><em class="${o.r?h.h==='t'?'ok':'no':''}">${o.r?h.h==='t'?'Tuttu':'Tutmadı':yz(o.p)}</em></button>`},
 yazK=o=>{const m=X.MZ.find(m=>m.id===o.id);return m?X.legT({h:0,a:0,...m},o.k):o.k==='ust'?'2,5 gol üstü':o.k==='a2'?'2,5 gol altı':o.k==='kg'?'İki takım da gol atar':yaz(o)};
const neden=o=>{const s=o.rs;if(!s)return'';const ki=n=>e(n.length>17?n.split(' ')[0]:n),l=(t,v)=>`<li class="ok"><i>✓</i><span>${t}</span><b>${v}</b></li>`,Y=[[ki(o.h)+', son maçları',s.f[0]],[ki(o.a)+', son maçları',s.f[1]],[ki(o.h)+', evinde',s.f[2]],[ki(o.a)+', deplasmanda',s.f[3]]];
  return`<div class="rsk kbr"><details${ACK.has('k'+o.id)?' open':''} data-rk="k${o.id}"><summary>Neden seçildi?</summary><h4>Bu tahmin son maçlarda kaç kez tutardı?</h4><ul>${Y.map(([t,x])=>l(t,x.join('/'))).join('')}${l('Ortalama destek',yz(s.ort))}</ul><h4>Diğer kontroller</h4><ul>${l('Tutma ihtimali',yz(o.p))}${s.din?.every(x=>x!=null)?l(`Dinlenme: ${ki(o.h)} ${s.din[0]} gün, ${ki(o.a)} ${s.din[1]} gün`,''):''}${l('Sakatlık, ceza ve haber araştırması','Geçti')}</ul></details></div>`},
 huni2=()=>{const H=KD.H;if(!H?.t)return'';const S=[['O günün bütün maçları',H.t],['Bilinen lig',H.b],['İhtimali %75-%85 arası',H.i],['Son maçlar ve dinlenme uygun',H.f],['Haber araştırmasını geçti',H.o]];return`<h3>xRay nasıl eliyor?</h3><p class="soft">${new Date(H.g+'T12:00Z').toLocaleDateString('tr-TR',{day:'numeric',month:'long'})} maçları</p><div class="hu">${S.map(([t,n],i)=>`<div style="--g:${[100,84,68,52,38][i]}%"><i></i><span>${t}</span><b>${n}</b></div>`).join('')}</div>`};
async function ciz2(k){if(!KD||Date.now()-kt_>12e4){try{KD=await(await fetch('onkat.json',{cache:'no-cache'})).json();kt_=Date.now()}catch(h){}}if(OY!=='kat'||!k.isConnected)return;if(!KD){k.innerHTML=OYS()+'<p class="none">Şu an alınamadı, birazdan tekrar dene.</p>';return}
  const T=KD.T.at(-1),a=T.l.at(-1),b=a&&!a.s?a:null,tut=T.l.filter(x=>x.s==='t').length,es=KD.T.slice(0,-1).reverse(),R=T.l.filter(x=>x.s!=='i').map((x,i)=>[i+1,x.s||'b']);while(R.length<10)R.push([R.length+1,'']);const sn=!b&&(a||es[0]?.l.at(-1)),st=b||sn;
  k.innerHTML=OYS()+`<div class="zn"><p>${KD.T.length}. deneme, 10 adımın ${tut} tanesi tuttu</p><b class="zp">${n0(T.p)}<small> puan</small></b><u><i style="width:${Math.max(1,tut*10)}%"></i></u><div class="zu"><span>1.000</span><span>10. adımda 1 milyon</span></div></div>
  <ol class="zt on_" aria-label="On adım">${R.map(([i,h])=>`<li class="${h?'h-'+h:''}"><i>${h==='t'?'✓':i}</i></li>`).join('')}</ol>
  ${st?`<h3>${b?gun1(Math.min(...b.l.map(o=>o.t)))+', günün 2 oranı':'Son adım'}</h3><div class="za h-${st.s||'b'}"><div class="zb"><span>${b?tut+1:st.s==='t'?tut:'Son'}${b||st.s==='t'?'. adım':' adım'}</span><em>${st.s?`<i>${HAD[st.s][0]}</i>${HAD[st.s][1]}`:'<i class="nk"></i>Bekliyor'}</em></div>${st.l.map(o=>bacak(o)+neden(o)).join('')}<div class="zr"><span>Tutma ihtimali<b>${yz(st.p)}</b></span><span>Denk oran<b>${dnk(st.p)}</b></span></div>${st.s?'':`<div class="zr"><span>Tutarsa<b>${n0(st.x/st.p)} puan</b></span><span>Tutmazsa<b>1.000’e döner</b></span></div>`}</div>`:''}
  ${b?'':`<p class="soft">${st?.v?e(st.v)+' Puan değişmedi. ':''}Şartları geçen liste hazır olunca burada görünür. Güvenilir maç çıkmazsa o gün boş geçer.</p>`}
  ${T.l.some(x=>x.s)?`<h3>Bu denemenin adımları</h3><ol class="zl">${T.l.filter(x=>x.s).map((x,i)=>`<li class="${x.s==='t'?'ok':x.s==='y'?'no':''}"><i>${HAD[x.s][0]}</i><span><b>${x.l.map(o=>e(yazK(o))).join(' + ')}</b><small>${gun(x.l[0].t)}</small></span><em>${x.s==='t'?n0(x.y):''}<small>${HAD[x.s][1]}</small></em></li>`).reverse().join('')}</ol>`:''}
  ${es.length?`<h3>Önceki denemeler</h3>${es.slice(0,20).map(t=>`<div class="ze"><span>${t.l.filter(x=>x.s==='t').length} adım tuttu<small>${gun(t.b)}</small></span><b>${n0(t.l.filter(x=>x.s==='t').at(-1)?.y||1000)}</b></div>`).join('')}`:''}
  ${huni2()}
  <h3>Maçlar neye göre seçiliyor?</h3><details class="kr_" open><summary>Seçim kuralları</summary><ol>
  <li><b>Yalnız bilinen ligler</b>Büyük futbol ligleri ve Avrupa kupaları, NBA, EuroLeague, NFL, NHL ve Türkiye voleybol ligleri.</li>
  <li><b>Her maç %75 ile %85 arası</b>Tek tek zayıf maç listeye giremez.</li>
  <li><b>Son maçlar desteklemeli</b>Tahmin, iki takımın son maçlarında, evinde ve deplasmanda ortalama en az %75 tutmuş olmalı. Dördünden biri bile %60’ın altındaysa maç elenir.</li>
  <li><b>Yorgun takım yok</b>İki takım da en az 3 gün dinlenmiş olmalı.</li>
  <li><b>Haber araştırması</b>Sakat, ceza, dinlendirme ve son haberlere internetten bakılır. Şüpheli maç, ihtimali yüksek olsa da elenir.</li>
  <li><b>Denk oran en az 2</b>Kalan maçlardan 2 ya da 3 tanesi birleşir. 2 oranı geçenler içinde tutma ihtimali en yüksek olan seçilir.</li>
  <li><b>Maç öncesi son kontrol</b>Kötü haber gelirse, ihtimal 4 puandan çok düşerse ya da maç ertelenirse ilk maç başlamadan vazgeçilir. Puan değişmez.</li>
  <li><b>Zorla maç yok</b>Şartları geçen liste çıkmazsa o gün boş geçer.</li>
  <li><b>Tutarsa, tutmazsa</b>Tutarsa puan denk oranla çarpılır. Tutmazsa ertesi gün 1.000 puandan başlar. 10 kez üst üste tutarsa 1 milyonu geçer.</li>
  <li><b>Hiçbir sonuç silinmez</b>Tutmayanlar da listede kalır, yayınlanan liste değişmez.</li></ol>
  <p>%75 destek, %60 sınırı ve dinlenme kuralı 27 Aralık’taki ilk adımdan sonra geldi. O adımdaki Mechelen maçının desteği %74.</p>
  <p>Bir liste yaklaşık iki denemenin birinde tutar; 10 adımın hepsinin tutma ihtimali binde bir kadardır. Para yok, yalnızca puan. 18+ Bahis tavsiyesi değildir.</p></details>`;
  k.querySelectorAll('[data-rk]').forEach(q=>q.addEventListener('toggle',()=>{q.open?ACK.add(q.dataset.rk):ACK.delete(q.dataset.rk)}));
  k.onclick=v=>{const i=v.target.closest('[data-m]')?.dataset.m;if(i&&X.MZ.some(m=>m.id===i)){v.stopPropagation();X.ac(i)}}}
document.addEventListener('click',v=>{const o=v.target.closest?.('[data-oy]')?.dataset.oy;if(!o||o===OY||!kk?.isConnected)return;OY=o;ciz(kk)});
let kk=null,sr=null,son='',cz=0;const imza=()=>JSON.stringify([D?.H,D?.Y,D?.T.length,D?.T.at(-1).l.map(a=>[a.id,hal(a)]),D?.T.at(-2)?.l.at(-1)]);
const say_=()=>{if(!kk?.isConnected){clearInterval(sr);sr=null;return}if(OY==='kat')return;if(document.hidden)return;const q=kk.querySelector('[data-sy]');if(q)q.innerHTML=sayac(+q.dataset.sy);
  if(Date.now()-cz>12e4){cz=Date.now();fetch('zincir.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{D=j}).catch(()=>{})}if(D&&imza()!==son)ciz(kk)};
async function ciz(k){if(!k)return;if(OY==='kat'){kk=k;return ciz2(k)}if(!D){k.innerHTML='<p class="soft">Yükleniyor</p>';yk??=fetch('zincir.json').then(r=>r.json()).then(j=>{D=j;cz=Date.now()}).catch(()=>{yk=null});await yk;if(!D||!k.isConnected){k.innerHTML='<p class="none">Şu an alınamadı, birazdan tekrar dene.</p>';return}}
  const T=D.T.at(-1),a=T.l.at(-1),b=a&&!a.s?a:null,w=Math.max(1,Math.log(T.p/1000)/Math.log(1000)*100),es=D.T.slice(0,-1).reverse(),en=Math.max(...D.T.map(t=>Math.max(t.p,...t.l.map(l=>l.y||0)))),tut=T.l.filter(l=>l.s==='t'),sn=!b?a||D.T.at(-2)?.l.at(-1):null,sT=sn&&(a?T:D.T.at(-2));kk=k;son=imza();sr??=setInterval(say_,1000);
  k.innerHTML=OYS()+`<div class="zn"><p>${D.T.length}. deneme, ${tut.length} adım tuttu</p><b class="zp">${n0(T.p)}<small> puan</small></b><u><i style="width:${w}%"></i></u><div class="zu"><span>1.000</span><span>1.000.000</span></div></div>
  ${T.l.length?seri(T):sT?seri(sT):seri(T)}
  <h3>${b?hal(b).h==='b'?'Sıradaki adım':hal(b).h==='c'?'Şu anki adım':'Son adım':D.Y?'Bugünlük bitti':'Sıradaki adım hazırlanıyor'}</h3>${b?adimK(b,T.l.length,T.p):`<p class="soft">${D.Y?'Bugünkü tahmin tutmadı, bugün yenisi yok. Yeni deneme yarın sabah.':'xRay güvendiği bir maç bulunca burada görünür. Güvenmediği gün adım atmaz.'}</p>${sn?`<h3>Son adım</h3>${adimK(sn,sT.l.length,sn.x)}`:''}`}
  <button class="main zk" data-zk="1">Paylaşım kartı yap</button><p class="soft zkn">Kartta adım ve puan görünür, tahminin ne olduğu yazmaz.</p>
  ${T.l.length>1||tut.length?`<h3>Bu denemenin adımları</h3><ol class="zl">${T.l.map(satir).reverse().join('')}</ol>`:''}
  ${es.length?`<h3>Önceki denemeler</h3><p class="soft">En çok ${n0(en)} puana çıktı.</p>${es.slice(0,E?60:5).map(t=>`<div class="ze"><span>${t.l.filter(l=>l.s==='t').length} adım tuttu<small>${gun(t.b)}</small></span><b>${n0(t.l.filter(l=>l.s==='t').at(-1)?.y||1000)}</b></div>`).join('')}${es.length>5&&!E?'<button class="wide" data-ze="1">Hepsini göster</button>':''}`:''}
  ${huni()}${b&&hal(b).h!=='y'||!b&&!D.Y?yol_(T.p,b):''}
  <h3>Arkadaşını çağır</h3><div class="pyl"><button data-zp="wa">WhatsApp</button><button data-zp="tg">Telegram</button><button data-zp="x">X</button></div>
  <details class="kr_"${ACK.has('kural')?' open':''} data-rk="kural"><summary>Seçim kuralları</summary><ol>
  <li><b>Yalnız bilinen ligler</b>Büyük futbol ligleri ve Avrupa kupaları, NBA, EuroLeague, NFL, NHL ve Türkiye voleybol ligleri. Az bilinen lig alınmaz.</li>
  <li><b>Denk oran en az 1,25</b>İhtimal %76 ile %80 arasında olmalı. Daha düşük ihtimalli maç hiç aday olmaz. Bu kural 26 Aralık’taki Celtic maçından sonraki adımlar için geçerli.</li>
  <li><b>Son maçlar da desteklemeli</b>Tahmin, iki takımın son maçlarında, evinde ve deplasmanda ortalama en az %70 tutmuş olmalı.</li>
  <li><b>Haber araştırması</b>Sakat, cezalı, dinlendirme ve son haberlere internetten bakılır. Şüpheli maç, ihtimali yüksek olsa da elenir.</li>
  <li><b>Maç öncesi son kontrol</b>Durum kötüleşirse maç başlamadan vazgeçilir ve bu burada açıkça yazılır.</li>
  <li><b>Bir günde birden fazla maç olabilir</b>Günlük sınır yok. Maç tutunca puan artar ve xRay aynı gün güvendiği başka maç varsa hemen onu yayınlar.</li>
  <li><b>Tutmazsa durur</b>O gün yenisi yayınlanmaz. Ertesi sabah 1.000 puandan yeni deneme başlar.</li>
  <li><b>Zorla maç yok</b>Güvenilir maç çıkmazsa o gün boş geçer.</li>
  <li><b>Hiçbir sonuç silinmez</b>Tutmayanlar da listede kalır, yayınlanan tahmin sonradan değişmez.</li></ol>
  <p>Son bir yılın maçlarında denendi: ilk üç kurala uyan 1.344 tahminin 1.065’i (%79) tuttu. Bu, geleceği göstermez; haber araştırması bu denemede yoktu.</p>
  <p>Bir milyon için yaklaşık 28 adımın üst üste tutması gerekir, ihtimali binde bir kadardır. Para yok, yalnızca puan. Bunu gerçek parayla denemek neredeyse her zaman hepsini kaybettirir. 18+ Bahis tavsiyesi değildir.</p></details>`;
  k.querySelectorAll('[data-rk]').forEach(q=>q.addEventListener('toggle',()=>{q.open?ACK.add(q.dataset.rk):ACK.delete(q.dataset.rk)}));
  k.onclick=v=>{const i=v.target.closest('[data-m]')?.dataset.m;if(i){v.stopPropagation();X.ac(i)}else if(v.target.closest('[data-ze]')){E=true;ciz(k)}else{const s=v.target.closest('[data-zp]')?.dataset.zp,u='https://matchxray.app/#zin',m=`xRay 1.000 puandan 1 milyona çıkmaya çalışıyor. Şu an ${n0(T.p)} puanda.${b?` ${durum().adim}. adımın tahmini ne?`:''}`;const kb=v.target.closest('[data-zk]');if(kb){kb.disabled=true;kb.textContent='Hazırlanıyor';kart().then(z=>X.kartGoster(z,pyz(),'1000’den 1 milyona paylaşım kartı','matchxray-1000-1m.png')).catch(()=>X.say('Kart hazırlanamadı, tekrar dene.')).finally(()=>{kb.disabled=false;kb.textContent='Paylaşım kartı yap'})}if(s)X.git(s==='wa'?'https://wa.me/?text='+encodeURIComponent(m+'\n'+u):s==='tg'?'https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(m):'https://x.com/intent/post?text='+encodeURIComponent(m+'\n\nmatchxray.app/#zin\n🔞 Yalnızca puan, bahis tavsiyesi değildir.'))}}}
// maç listelerinde ve maç sayfasında "1000 → 1M maçı" işareti için: bu maç son denemelerin bir adımı mı
const mac=id=>{for(const T of(D?.T||[]).slice(-3)){let n=0;for(const a of T.l){if(a.s==='i')continue;n++;if(a.id===id)return{adim:n,t:yaz(a)}}}return null};
yk??=fetch('zincir.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{D=j;cz=Date.now();X.zinY?.()}).catch(()=>{yk=null});
document.addEventListener('click',v=>{if(v.target.closest('[data-zrt]'))document.querySelector('#nav [data-v=zin]')?.click()});
window.ZINCIR={ciz,mac}})();
