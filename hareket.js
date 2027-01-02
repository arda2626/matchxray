// KAYAN MANŞET VE SKOR EFEKTİ (kullanıcı isteği, 2 Ocak 2027). Yalnız görünüm: skor ve tahmin değişmez.
// Kaydırdıkça manşetteki formalar ve skor küçülüp üstte ince bir skor çubuğuna dönüşür. Kartın kendi parçaları sayfayla birlikte kayar,
// yalnız transform değişir; yerleri çubuktakiyle çakışınca çubuk görünür. Skor değişince rakam döner, kart gol atanın renginde parlar.
(()=>{const X=()=>window.MX,az=()=>document.documentElement.classList.contains('az-hareket')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ---- skor farkı (saf işlev, sınaması hareket.test.mjs): ilk görülen skor ve küçülen skor parlamaz
  const fark=(e,y)=>!e||!y?null:[0,1].map(i=>{const a=e[i],b=y[i];return a==null||b==null||String(a)===String(b)?0:+b>+a?1:-1});
  if(typeof document==='undefined')return;
  const B=document.createElement('button');B.id='mnb';B.hidden=true;B.tabIndex=-1;
  let O=null,ac=0,kare=0;
  const orta=r=>[r.left+r.width/2,r.top+r.height/2],P=k=>[k.querySelector('.mt.e .sh'),k.querySelector('.ms strong'),k.querySelector('.mt.d .sh')],
    temiz=k=>{for(const e of k.querySelectorAll('[data-hr]')){e.style.transform=e.style.opacity='';e.removeAttribute('data-hr')}},
    kart=()=>{const n=document.querySelector('.v-mn');if(!n||!n.offsetParent)return null;const L=[...n.children];if(!L.length)return null;const g=L[0].offsetLeft;return L.reduce((a,b)=>Math.abs(b.offsetLeft-g-n.scrollLeft)<Math.abs(a.offsetLeft-g-n.scrollLeft)?b:a)},
    doldur=k=>{const x=X(),m=x?.MZ.find(m=>m.id===k.dataset.m);if(!m)return 0;const lv=k.classList.contains('lv'),d=k.querySelector('.ml em')?.textContent||'',ad=i=>x.esc(x.T[i][0]),r=[...k.querySelectorAll('.ms .sk')].map(e=>x.esc(e.textContent)),s=r.length?`<span class="sk">${r[0]}</span><u>-</u><span class="sk">${r[1]}</span>`:x.esc(k.querySelector('.ms strong').textContent),an=[m.id,lv,d,s].join('|');
      if(B.dataset.an!==an){B.dataset.an=an;B.dataset.m=m.id;B.style.cssText=x.duo(m);B.className=lv?'lv':'';B.innerHTML=`<b class="n1">${ad(m.h)}</b>${x.shirt(m.h)}<span class="o1"><strong>${s}</strong><small>${lv?'<i></i>':''}${x.esc(d)}</small></span>${x.shirt(m.a)}<b class="n2">${ad(m.a)}</b>`;const g=ES.get(m.id);if(lv&&g?.z&&Date.now()-g.z<900&&!az())oynat(B,g,m.id)}return 1},
    // ölçü: parçaların yeri bir kez okunur, kaydırırken okunmaz
    olc=()=>{if(O)temiz(O.k);O=null;const k=document.documentElement.classList.contains('pc')?null:kart(),h=document.querySelector('header');if(!k||!h||!doldur(k)){goster(0);B.hidden=true;return}
      B.hidden=false;B.style.top=h.offsetHeight+'px';const q=P(k),b=[...B.querySelectorAll('.sh,strong')],b3=[b[0],b.find(e=>e.tagName==='STRONG'),b.at(-1)];if(q.some(e=>!e)||b3.some(e=>!e)){B.hidden=true;return}
      const K=q.map(e=>e.getBoundingClientRect()),H=b3.map(e=>e.getBoundingClientRect()),y=scrollY,s1=orta(K[0])[1]+y-orta(H[0])[1];
      O={k,q,s1,s0:s1-Math.min(120,Math.max(40,s1)),v:q.map((e,i)=>{const a=orta(K[i]),c=orta(H[i]);return{dx:c[0]-a[0],dy:c[1]-orta(H[0])[1]-(a[1]-orta(K[0])[1]),o:H[i].height/K[i].height}}),sol:[...k.querySelectorAll('.mt b,.ms small')]};uygula()},
    goster=v=>{B.classList.toggle('ac',!!v);if(ac===v)return;ac=v;B.tabIndex=v?0:-1;B.setAttribute('aria-hidden',v?'false':'true')},
    uygula=()=>{kare=0;if(!O)return;if(!O.k.isConnected)return olc();if(!O.k.offsetParent)/* başka sayfa açık */return goster(0);const p=Math.min(1,Math.max(0,(scrollY-O.s0)/(O.s1-O.s0)));goster(p>=1?1:0);if(p===O.p||az()&&p<1&&!O.p)return;O.p=p;
      if(az())return;const e=p*p*(3-2*p);O.q.forEach((n,i)=>{const d=O.v[i];n.dataset.hr='';n.style.transform=p?`translate3d(${(d.dx*e).toFixed(2)}px,${(d.dy*e).toFixed(2)}px,0) scale(${(1+(d.o-1)*e).toFixed(4)})`:''});for(const n of O.sol){n.dataset.hr='';n.style.opacity=p?Math.max(0,1-p*1.8).toFixed(3):''}},
    iste=()=>{if(!kare)kare=requestAnimationFrame(uygula)};
  // ---- skor efekti
  const ES=new Map,
    skorlar=()=>{const x=X();if(!x?.CN)return;const G=new Map;
      for(const e of document.querySelectorAll('.v-mk.lv[data-m],#tl .yk[data-m],#tl .m[data-m]')){const id=e.dataset.m;let f=G.get(id);if(f===undefined){const c=x.CN[id],y=c?.st==='in'&&Array.isArray(c.s)?[c.s[0],c.s[1]]:null,o=ES.get(id);f=fark(o?.s,y);if(y){if(f&&(f[0]||f[1])){ES.set(id,{s:y,e:o.s,f,z:Date.now()})}else if(!o)ES.set(id,{s:y,z:0});const g=ES.get(id);f=g.z&&Date.now()-g.z<900?g:null}else{ES.delete(id);f=null}G.set(id,f)}
        if(f&&!az())oynat(e,f,id)}},
    oynat=(k,g,id)=>{if(k.dataset.sz===String(g.z))return;k.dataset.sz=g.z;const x=X(),m=x.MZ.find(m=>m.id===id),r=k.querySelectorAll('.sk,.yr>b,.tm>b'),gc=Date.now()-g.z;if(r.length<2||!m)return;
      g.f.forEach((d,i)=>{if(!d)return;const e=r[i];e.dataset.e=g.e[i];e.style.animationDelay=-gc+'ms';e.classList.add('skd',d>0?'art':'eks');e.addEventListener('animationend',()=>{e.classList.remove('skd','eks');e.removeAttribute('data-e');e.style.animationDelay='';setTimeout(()=>e.classList.remove('art'),1100)},{once:true})});
      const a=g.f[0]>0?0:g.f[1]>0?1:-1;if(a<0||k===B)return;const p=document.createElement('i');p.className='glp'+(a?' sg':'')+(/^(fut|hok|han|fts)$/.test(m.s)?'':' az_');p.style.cssText=x.duo(m);p.style.animationDelay=-gc+'ms';p.setAttribute('aria-hidden','true');k.classList.add('glk');k.append(p);p.addEventListener('animationend',()=>{p.remove();k.classList.remove('glk')})};
  B.addEventListener('click',()=>X().enter(B));
  const kur=()=>{document.body.append(B);const t=document.getElementById('tl');if(!t)return;
    new MutationObserver(l=>{if(l.every(r=>[...r.addedNodes,...r.removedNodes].every(n=>n.className==='glp'||/^glp /.test(n.className||''))))return;skorlar();olc();izle()}).observe(t,{childList:true,subtree:true});
    const S=document.getElementById('tara');if(S)new MutationObserver(olc).observe(S,{attributes:true,attributeFilter:['hidden']});
    const K=document.getElementById('karne');if(K)new MutationObserver(izle).observe(K,{childList:true,subtree:true});izle();
    addEventListener('scroll',iste,{passive:true});t.addEventListener('scroll',e=>{if(e.target.classList?.contains('v-mn')&&O&&kart()!==O.k)olc();else if(O?.p&&e.target.classList?.contains('v-mn'))olc()},{capture:true,passive:true});
    let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;olc()}});document.fonts?.ready.then(olc);skorlar();olc()};
  // ---- ilk görünüşte bir kez: tutan listenin üstünden röntgen ışığı geçer, başarı göstergesi dolar. Sayılar değişmez
  const gordu=new Set,IO='IntersectionObserver'in window?new IntersectionObserver(l=>{for(const{target:e,isIntersecting:v}of l){if(!v)continue;IO.unobserve(e);const k=e.dataset.gk;if(gordu.has(k)||az())continue;gordu.add(k);if(e.classList.contains('v-dl_')){e.querySelectorAll('path').forEach((p,i)=>p.style.setProperty('--i',i));e.classList.add('dol_')}else e.classList.add('tar_')}},{threshold:.45}):null,
    izle=()=>{if(IO)for(const e of document.querySelectorAll('.aikm.tt_:not([data-gk]),.v-dl_:not([data-gk]),.f-sm:not([data-iz]),.f-zr:not([data-iz]),.f-hg:not([data-iz]),.f-kt:not([data-iz])')){e.dataset.iz=1;e.dataset.gk=e.dataset.gk||(e.classList.contains('f-hg')?'harita':'')||e.classList.contains('v-dl_')?'gosterge':e.textContent.slice(0,160);if(!gordu.has(e.dataset.gk))IO.observe(e)}};
  window.HAREKET={fark,olc};if(window.FKR)window.FKR.izle=izle;document.readyState==='loading'?document.addEventListener('DOMContentLoaded',kur):kur()})();
