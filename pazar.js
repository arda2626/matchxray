// MAÇ PAZARLARI: maç özetinde en çok bakılan bahis dışı seçeneklerin kısa listesi. Hesap yapmaz; bütün yüzdeler Tahminler sekmesiyle aynı yerden,
// app.js'teki markets() listesinden (ortak skor dağılımı) gelir. Sonucu belli olmuş çizgiler ve verisi olmayan bölümler yazılmaz.
(()=>{'use strict';
const X=window.MX,$=i=>document.getElementById(i),e=X.esc,yz=v=>Math.min(99,Math.max(1,Math.round(v*100))),acik=v=>v>.012&&v<.988;
// alt/üst çizgisi: solda alt, sağda üst; büyük olan taraf vurgulanır
const cizgi=(ad,alt,ust,s0,s1)=>{const u=yz(ust),a=100-u;return`<div class="pzc"><span class="${a>u?'on':''}">${s0}<b>%${a}</b></span><i role="img" aria-label="${ad}: ${s0} %${a}, ${s1} %${u}"><u style="width:${a}%"></u></i><span class="${u>=a?'on':''}"><b>%${u}</b>${s1}</span><em>${ad}</em></div>`};
const kutu=r=>{const q=X.yzT(r)||r.map(x=>yz(x[1])),mx=Math.max(...q);return`<div class="pzk n${r.length}">${r.map((x,i)=>`<div class="${q[i]===mx?'on':''}"><b>%${q[i]}</b><span>${e(x[0])}</span></div>`).join('')}</div>`};
const altust=(r,b)=>{const g=new Map;for(const[n,v]of r){const z=/^([\d,]+) (üst|alt)$/.exec(n);if(z)(g.get(z[1])||g.set(z[1],{}).get(z[1]))[z[2]]=v}return[...g].map(([x,o])=>[x,o.üst??1-o.alt]).filter(([,u])=>acik(u)).slice(0,4).map(([x,u])=>cizgi(`${x} ${b}`,1-u,u,'Alt','Üst')).join('')};
// maçtaki bölümler: [başlık, içerik]
function bolum(m){const L=new Map(X.paz()),al=n=>L.get(n),B=[],ek=(t,h)=>h&&B.push([t,h]),ks=k=>{const n=X.T[k][0];return n.length>16?X.shAd?.(k)||n.split(' ').slice(0,2).join(' ')+(/ \(K\)$/.test(n)?' (K)':''):n};
  if(!m.w2){const cs=al('Çifte şans');if(cs&&cs.every(x=>x[1]<.995))ek('Çifte şans',kutu([[ks(m.h)+' yenilmez',cs[0][1]],['Beraberlik olmaz',cs[1][1]],[ks(m.a)+' yenilmez',cs[2][1]]]));
    if(al('Toplam gol'))ek('Toplam gol',altust(al('Toplam gol'),'gol'));const k=al('Karşılıklı gol');if(k&&acik(k[0][1]))ek('Karşılıklı gol',cizgi('İki takım da gol atar',k[1][1],k[0][1],'Yok','Var'));
    const y=al('İlk yarı golleri');if(y)ek('İlk yarı golleri',altust(y,'gol'));return B}
  if(m.s==='vol'||m.s==='ten'){const s=al('Toplam set');if(s)ek('Toplam set',kutu(s));const z=al('En az bir set alır');if(z)ek('En az bir set alır',kutu(z.map((x,i)=>[ks(i?m.a:m.h),x[1]])));return B}
  const t=al('Toplam sayı');if(t)ek('Toplam sayı',altust(t.filter(([n])=>t.filter(x=>x[0].split(' ')[0]===n.split(' ')[0]).length>1),'sayı'));
  const f=al('Maç kaç farkla biter?');if(f)ek('Maç kaç farkla biter?',kutu(f));return B}
let son='';
function ciz(){const h=$('trd');if(!h)return;let k=$('mx-market-panel');if(!k){k=document.createElement('section');k.id='mx-market-panel';k.className='pzr';h.before(k);k.addEventListener('click',o=>{if(o.target.closest('[data-pzh]'))X.sec('olas')})}
  const m=X.view()==='mac'?X.cur():null;let B=[];try{if(m&&!m.az&&!X.fin(m)&&m.s!=='mma')B=bolum(m)}catch(o){B=[]}
  const y=B.length?`<header><h3>Maç pazarları</h3><button data-pzh>Hepsi</button></header>`+B.map(([t,c])=>`<div class="pzb"><h4>${t}</h4>${c}</div>`).join(''):'';if(k.hidden!==!y)k.hidden=!y;if(k._y!==y)k.innerHTML=k._y=y}
const tik=()=>{if(document.hidden||X.view()!=='mac'){son='';return}const m=X.cur(),a=m?m.id+(X.lv(m)?JSON.stringify([X.skor(m)?.s,X.skor(m)?.min]):m.p+''+m.l):'';if(a!==son){son=a;ciz()}};
document.addEventListener('click',()=>setTimeout(tik,0));setInterval(tik,1500);window.PAZAR={ciz,tik};tik();
})();
