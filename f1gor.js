// Formula 1 bölümü: sıradaki yarış, takvim, son yarışlar ve puan durumu. Veri f1.js'ten (yaris.mjs) gelir
(()=>{const F=window.F1;if(!F)return;let s=0;const e=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;'),d=(t,o)=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',...o}),gn=t=>d(t,{day:'numeric',month:'long'}),sa=t=>d(t,{hour:'2-digit',minute:'2-digit'});
const kal=t=>{const m=Math.max(0,Math.round((t-Date.now())/6e4));return m<60?m+' dk kaldı':m<2880?Math.floor(m/60)+' saat kaldı':Math.floor(m/1440)+' gün kaldı'};
window.F1G=()=>{const n=Date.now(),ge=F.Y.filter(y=>y.t>n-3*36e5&&!y.s),bi=F.Y.filter(y=>y.s).reverse(),x=ge[0],T=['Takvim','Sonuçlar','Pilotlar','Takımlar'];
  const sat=(l)=>`<div class="day f1t">${l.map(([a,p],i)=>`<p><b>${i+1}</b><span>${e(a)}</span><em>${String(p).replace('.',',')}</em></p>`).join('')}</div>`;
  let h=x?`<div class="kar f1k"><small>Sıradaki yarış · ${kal(x.o[0][1]>n?x.o[0][1]:x.t)}</small><h3>${x.by} ${e(x.ad)} Grand Prix</h3>${x.o.map(([a,t])=>`<p class="${t<n-2*36e5?'gc':''}${a==='Yarış'?' yr':''}"><span>${a}</span><b>${d(t,{day:'numeric',month:'short',weekday:'short'})} ${sa(t)}</b></p>`).join('')}</div>`:'';
  h+=`<div class="chips" style="padding-top:12px">${T.map((t,i)=>`<button data-f1="${i}" aria-pressed="${s===i}">${t}</button>`).join('')}</div>`;
  if(s===0)h+=ge.length?`<div class="day f1t">${ge.map(y=>`<p><b>${y.by}</b><span>${e(y.ad)}</span><em>${gn(y.t)}, ${sa(y.t)}</em></p>`).join('')}</div>`:'<p class="none">Yeni takvim açıklanınca burada görünür.</p>';
  else if(s===1)h+=bi.length?bi.slice(0,24).map(y=>`<details class="day f1d"><summary><b>${y.by}</b><span>${e(y.ad)}<small>${gn(y.t)}</small></span><em>🏆 ${e(y.s[0])}</em></summary><ol>${y.s.map(p=>`<li>${e(p)}</li>`).join('')}</ol></details>`).join(''):'<p class="none">Henüz biten yarış yok.</p>';
  else h+=`<p class="soft" style="margin-top:10px">${F.yil} sezonu puan durumu</p>`+sat(s===2?F.P:F.K);
  return h+'<p class="soft" style="margin-top:14px">Saatler Türkiye saatidir. Yarış sonuçları ve puanlar yarış bitince güncellenir. Formula 1 için tahmin yapılmaz.</p>'};
document.addEventListener('click',v=>{const b=v.target.closest?.('[data-f1]');if(b){s=+b.dataset.f1;const y=scrollY;window.MX.yenile();scrollTo(0,y)}})})();
