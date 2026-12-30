// SON 10 DAKİKA: maç özetindeki Baskı grafiğinin altında, servisimizin maç sürerken kaydettiği tehlikeli atak ve korner sayılarının son 10 dakikalık farkı.
// Yalnız bilgi satırıdır; tahmin yüzdesine girmez. Kayıt eksik ya da bayatsa hiç görünmez.
(()=>{
// g: /grafik cevabı {l:[[dk,atakEv,atakDep,tehlEv,tehlDep]],k:[[dk,kornerEv,kornerDep,..]]}, dk: maçın şimdiki dakikası -> {t:[ev,dep],k:[ev,dep],y:-1|0|1} ya da null
// kaynak ara sıra bir iki dakika bozuk sayı gönderir (73, 91, 74). Sayılar geri gitmez: son satır öncekinden düşükse beklenir, sonrakinden yüksek kalan satır atılır
const temiz=l=>{const az=(a,b)=>[1,2,3,4].every(i=>a[i]<=b[i]),n=l.length;if(n>1&&!az(l[n-2],l[n-1]))return[];const o=[];for(let i=n-1;i>=0;i--)if(!o.length||az(l[i],o[0]))o.unshift(l[i]);return o};
const hesap=(g,dk)=>{const l=temiz((g?.l||[]).filter(r=>r[0]>0)),s=l.at(-1);if(!s||s[0]<12||dk-s[0]>4||dk<s[0]-2)return null;
  const b=l.filter(r=>r[0]<=s[0]-10).at(-1);if(!b||b[0]<s[0]-13)return null;const t=[s[3]-b[3],s[4]-b[4]];if(t.some(x=>!(x>=0)))return null;
  const kb=(g.k||[]).filter(r=>r[0]<=b[0]).at(-1)||[0,0,0],ks=(g.k||[]).at(-1)||kb,k=[ks[1]-kb[1],ks[2]-kb[2]].map(x=>Math.max(0,x)),n=t[0]+t[1];
  return n+k[0]+k[1]?{t,k,y:n>=5&&t[0]>=n*.65?0:n>=5&&t[1]>=n*.65?1:-1}:null};
if(typeof window==='undefined'){globalThis.BASKI_HESAP=hesap;globalThis.BASKI_TEMIZ=temiz;return}
const API=window.AYAR?.api,B={},S={};let is=0;
const htm=m=>{const X=window.MX,L=X?.CN[m.id],r=L&&L.st==='in'&&L.d!=='Devre arası'&&hesap(B[m.id],L.min);if(!r)return'';const[a,b]=r.t,n=a+b||1;
  return`<div class="bsk"><p><small>Son 10 dk</small><span>${r.y<0?'Dengeli':`<bdi>${X.T[r.y?m.a:m.h][0]}</bdi> <em>baskılı</em>`}</span></p><p><small>Tehlikeli atak</small><b>${a}</b><i><u style="flex:${a||.01};background:var(--hb)"></u><u style="flex:${b||.01};background:var(--ab)"></u></i><b>${b}</b>${r.k[0]+r.k[1]?`<small>Korner</small><b>${r.k[0]}-${r.k[1]}</b>`:''}</p></div>`};
window.BASKI=m=>m.s==='fut'?`<div class="bsy" data-bs="${m.id}">${htm(m)}</div>`:'';
// yalnız ekranda görünen kartlar, maç başına dakikada bir
const tur=async()=>{const X=window.MX;if(is||!API||!X||document.hidden)return;is=1;try{const n=Date.now(),q=[...document.querySelectorAll('[data-bs]')].filter(e=>{const r=e.parentNode.getBoundingClientRect();return r.height&&r.bottom>0&&r.top<innerHeight}).map(e=>X.MZ.find(m=>m.id===e.dataset.bs)).filter(m=>m&&X.ssy(m)&&n-(S[m.id]||0)>6e4).slice(0,6);
  await Promise.all(q.map(async m=>{S[m.id]=n;const r=await fetch(API+'/grafik?m='+X.ssy(m),{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(1e4)}).catch(()=>0);if(r&&r.ok)B[m.id]=await r.json().catch(()=>B[m.id]);for(const e of document.querySelectorAll('[data-bs]'))if(e.dataset.bs===m.id){const h=htm(m);if(e.innerHTML!==h)e.innerHTML=h}}))}finally{is=0}};
setInterval(tur,2e3)})();
