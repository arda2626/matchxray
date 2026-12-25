// Bilgisayar düzeninin yan bölümleri: solda büyük ligler, sağda maç seçilmemişken günün özeti. Telefonda hiçbir şey yapmaz
(()=>{const X=window.MX;if(!X?.PC)return;const $=i=>document.getElementById(i),e=X.esc,LB=[['tr','🇹🇷'],['cl','⭐'],['en','🏴󠁧󠁢󠁥󠁮󠁧󠁿'],['es','🇪🇸'],['it','🇮🇹'],['de','🇩🇪'],['fr','🇫🇷'],['nb','🇺🇸'],['el','🏀'],['va','🇹🇷']].filter(([l])=>X.LG[l]);let G=null;
$('pclg').innerHTML='<h4>Büyük ligler</h4>'+LB.map(([l,b])=>`<button data-pl="${l}"><i>${b}</i>${e(X.LG[l])}</button>`).join('');
$('pclg').addEventListener('click',v=>{const l=v.target.closest('[data-pl]')?.dataset.pl;if(l)X.lig(l)});
const cp=l=>l.reduce((a,o)=>a*o.p,1),g0=t=>new Date(t-108e5).toISOString().slice(0,10),M=i=>X.MZ.find(m=>m.id===i);
const BY=['tr','cl','ue','en','es','it','de','fr','nb','el','tt','nf','va','vb'];
function ciz(){const n=Date.now(),k=$('pcd');if(document.documentElement.classList.contains('pcm'))return;let h='';
  if(G)for(const g of[g0(n),g0(n+864e5)]){const L=(G[g]||[]).filter(x=>X.kpA(x.c)&&x.l.every(o=>M(o.id)&&M(o.id).t>n)).sort((a,b)=>cp(b.l)-cp(a.l)).slice(0,3);if(!L.length)continue;h+=`<section><h3>${g===g0(n)?'Bugünün':'Yarının'} kuponları</h3>${L.map(x=>`<button class="pk" data-pk="1"><b>${e(X.kpA(x.c))}</b><small>${x.l.map(o=>{const m=M(o.id);return e(X.T[m.h][0]+' - '+X.T[m.a][0])}).join('<br>')}</small><em>%${Math.min(99,Math.round(cp(x.l)*100))}</em></button>`).join('')}</section>`;break}
  const s=m=>{const i=BY.indexOf(m.lg);return i<0?99:i},C=X.MZ.filter(m=>X.lv(m)).sort((a,b)=>s(a)-s(b)||a.t-b.t).slice(0,4),Y=X.MZ.filter(m=>m.t>n&&m.t<n+36*36e5&&s(m)<99).sort((a,b)=>s(a)-s(b)||a.t-b.t).filter((m,i,L)=>L.slice(0,i).filter(q=>q.lg===m.lg).length<2).slice(0,6).sort((a,b)=>a.t-b.t);
  if(C.length)h+=`<section><h3>Şu an canlı</h3><div class="day">${C.map(m=>X.card(m,2)).join('')}</div></section>`;
  if(Y.length)h+=`<section><h3>Büyük maçlar</h3><div class="day">${Y.map(m=>X.card(m,2)).join('')}</div></section>`;
  h+=`<section class="bg"><a href="/yaris/">xRay’i geçebilir misin?<small>5 büyük maç, 20 saniye, üyelik yok</small></a><a href="https://t.me/${X.BOT}?startgroup=g" target="_blank" rel="noopener">Telegram grubuna ekle<small>Maçlar ve ihtimaller bir komutla gruba gelsin</small></a></section><p class="ip">Listeden bir maça tıkla, ayrıntısı burada açılsın. Esc ile kapat, / ile takım ara.</p>`;
  if(k.dataset.h!==h){k.dataset.h=h;k.innerHTML=h}}
window.PCD=ciz;ciz();fetch('kupon.json').then(r=>r.json()).then(j=>{G=j.G;ciz()}).catch(()=>{});setInterval(()=>{if(!document.hidden)ciz()},6e4);
$('pcd').addEventListener('click',v=>{const m=v.target.closest('[data-m]')?.dataset.m;if(m)return X.ac(m);if(v.target.closest('[data-pk]'))$('nav').querySelector('[data-v=kup]').click()});
document.addEventListener('keydown',v=>{if(v.ctrlKey||v.metaKey||v.altKey)return;const y=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);if(v.key==='Escape'){if(document.documentElement.classList.contains('pcm'))$('bk').click()}else if(v.key==='/'&&!y){v.preventDefault();$('nav').querySelector('[data-v=lig]').click();setTimeout(()=>$('find').focus())}})})();
