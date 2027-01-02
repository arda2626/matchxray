// YERİNDE DUR: canlı bilgi gelip ekran yeniden çizilince okunan yer kaymaz, yana kaydırılan satırlar başa dönmez (kullanıcı isteği, 2 Ocak 2027).
// Safari bunu kendisi yapmıyor. Kişi bir yere bastıysa karışılmaz: o hareket kişinindir. Hiçbir sayıyı değiştirmez
(()=>{const ST={bas:0,dn:0,A:[],k:'',Y:new Map};window.YERINDE=ST;
  // elle yapılan kısa süre: dokunuştan sonra açılan sayfa kendi yerini kendi ayarlar
  const el=()=>Date.now()-ST.bas<1800,kay=()=>document.documentElement.classList.contains('ip')?document.body:document.scrollingElement;
  const anah=()=>{const X=window.MX,k=document.getElementById('ek');return X?[X.view?.(),document.body.dataset.ek,X.tab?.(),k&&!k.hidden?k.dataset.k:'',X.view?.()==='mac'?X.cur?.()?.id:''].join():''};
  const yz=e=>(e.textContent||'').trim().slice(0,90),ust=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement)if(/fixed|sticky/.test(getComputedStyle(q).position))return 1;return 0};
  /* sayfa baştayken kayacak yer yoktur: ölçü almak her çizimi yavaşlatıyordu */const yaz=()=>{ST.k=anah();ST.A=[];if(window.MX?.PC||!(ST.y>20))return;const x=Math.round(innerWidth*.35);for(let y=110;y<innerHeight*.75&&ST.A.length<5;y+=46){const e=document.elementFromPoint(x,y);if(!e||e===document.body||e===document.documentElement||ST.A.some(a=>a.e===e)||ust(e))continue;const t=yz(e);if(t.length<3||e.offsetHeight>innerHeight*.6)continue;ST.A.push({e,t,g:e.tagName,n:-1,y:e.getBoundingClientRect().top})}
    for(const a of ST.A)a.n=[...document.getElementsByTagName(a.g)].filter(q=>yz(q)===a.t).indexOf(a.e)};
  const bul=a=>a.e.isConnected?a.e:[...document.getElementsByTagName(a.g)].filter(q=>yz(q)===a.t)[a.n];
  const ad=e=>{const c=e.id||e.classList[0];return c&&[anah(),c,e.id?0:[...document.getElementsByClassName(c)].indexOf(e)].join('|')};
  const yan=()=>{const k=anah()+'|';for(const[n,o]of ST.Y){if(!n.startsWith(k)||o.e.isConnected)continue;const[,c,i]=n.split('|'),e=document.getElementById(c)||document.getElementsByClassName(c)[i];if(!e)continue;o.e=e;if(e.scrollWidth>e.clientWidth&&Math.abs(e.scrollLeft-o.x)>1){const s=e.style.scrollBehavior;e.style.scrollBehavior='auto';e.scrollLeft=o.x;e.style.scrollBehavior=s}}};
  const duz=()=>{const b=kay();if(!window.MX||!b)return;yan();if(MX.PC)return;if(!(ST.y>20)){ST.dn=0;ST.A=[];return}if(!el()&&anah()===ST.k&&b.scrollTop>20){let ok=!ST.A.length;for(const a of ST.A){const e=bul(a);if(!e||!e.offsetHeight)continue;const d=e.getBoundingClientRect().top-a.y;if(Math.abs(d)>1&&Math.abs(d)<6000)b.scrollTo({top:b.scrollTop+d,behavior:'auto'});ok=1;break}/* çeviri bir adım sonra gelir: yazı bulunamazsa iki kare daha beklenir */if(!ok&&ST.dn<2){ST.dn++;requestAnimationFrame(duz);return}}ST.dn=0;yaz()};
  let bek=0;const son=()=>{if(!bek){bek=1;requestAnimationFrame(()=>{bek=0;if(!ST.dn)yaz()})}};
  for(const t of['click','keydown','change'])document.addEventListener(t,()=>{ST.bas=Date.now()},true);
  document.addEventListener('scroll',e=>{const t=e.target;if(t===document||t===document.body||t===document.documentElement){ST.y=kay()?.scrollTop||0;son();return}if(t.scrollWidth>t.clientWidth+2){const n=ad(t);if(n)ST.Y.set(n,{e:t,x:t.scrollLeft})}},{capture:true,passive:true});
  const kur=()=>{new MutationObserver(duz).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});setInterval(()=>{if(!document.hidden)son()},1500)};
  if(document.body)kur();else document.addEventListener('DOMContentLoaded',kur)})();
