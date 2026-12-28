/* MatchXray: model-backed market panel. Only show markets supported by current model/data. Live-only values require live timing and live probability. */
(()=>{'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>=0?1-d:d};
const pois=(l,n=12)=>{const a=[Math.exp(-Math.max(0,l))];for(let i=1;i<=n;i++)a.push(a[i-1]*l/i);return a};
const goalDist=(lh,la,sh=0,sa=0)=>{const h=pois(lh),a=pois(la);let w=0,d=0,l=0,b=0,tot=0;for(let i=0;i<h.length;i++)for(let j=0;j<a.length;j++){const q=h[i]*a[j],x=sh+i,y=sa+j;tot+=q;if(x>y)w+=q;else if(x===y)d+=q;else l+=q;if(x>0&&y>0)b+=q}return{p:[w/tot,d/tot,l/tot],b:b/tot,over:n=>{let v=0;for(let i=0;i<h.length;i++)for(let j=0;j<a.length;j++)if(sh+sa+i+j>n)v+=h[i]*a[j];return v/tot}}};
const pct=p=>Number.isFinite(p)?Math.max(0,Math.min(100,p*100)).toFixed(1)+'%':'—';
const decOdds=x=>Number.isFinite(+x)&&+x>1?(+x).toFixed(2):'';
const oddsFor=(o,kind)=>{if(!o)return'';if(kind==='win'&&Array.isArray(o.moneyline))return o.moneyline.length===3?o.moneyline.map(decOdds):o.moneyline.map(decOdds);if(kind==='total'&&o.total)return[decOdds(o.total.over),decOdds(o.total.under)];if(kind==='spread'&&o.spread)return[decOdds(o.spread.home),decOdds(o.spread.away)];return[]};
const label=m=>({fut:'Futbol',bas:'Basketbol',ame:'NFL',hok:'NHL',vol:'Voleybol',ten:'Tenis'}[m.s]||m.s);
const market=(name,p,odds,meta='',source='Model')=>({name,p,odds,meta,source});
const rawMarkets=(od,m)=>{
 const out=[],books=Array.isArray(od?.markets)?od.markets:[];
 const cat=name=>{const n=String(name).toLowerCase();
  if(/corner/.test(n))return'Korner';
  if(/card|booking|yellow|red card/.test(n))return'Kart';
  if(/player|scorer|rebounds|assists|three.?point|blocks|steals/.test(n))return'Oyuncu';
  if(/quarter|period|inning/.test(n))return'Periyot';
  if(/set/.test(n))return'Set';
  if(/game/.test(n))return'Oyun';
  if(/half|1st half|2nd half/.test(n))return'Devre';
  if(/shot/.test(n))return'Şut';
  if(/spread|handicap/.test(n))return'Handikap';
  if(/total|over.?under|points/.test(n))return'Toplam';
  return null;
 };
 for(const book of books.slice(0,3)){
  for(const [betName,values0] of Object.entries(book?.bets||{})){
   const category=cat(betName),bn=String(betName);
   if(!category||/match winner|1x2|moneyline|home\/away/i.test(bn))continue;
   const values=(Array.isArray(values0)?values0:[]).filter(v=>Number.isFinite(+v?.oran)&&+v.oran>1&&v.value!=null);
   if(!values.length)continue;
   const groups=new Map();
   for(const v of values){
    const value=String(v.value),z=/^(.*?)\s*(over|under)\s+(-?\d+(?:\.\d+)?)$/i.exec(value);
    const key=z?z[1].trim()+'|'+z[3]:'__all__';
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({value,side:z?.[2]?.toLowerCase(),oran:+v.oran});
   }
   for(const [key,items] of groups){
    if(!items.length)continue;
    const line=key==='__all__'?'':key.split('|').pop(),prefix=key==='__all__'?'':key.slice(0,key.lastIndexOf('|'));
    if(category==='Toplam'&&line&&Number.isFinite(+od?.total?.line)&&Math.abs(+line-(+od.total.line))<.001)continue;
    if(category==='Handikap'&&line&&Number.isFinite(+od?.spread?.line)&&Math.abs(+line-(+od.spread.line))<.001)continue;
    if(category==='Toplam'&&m.s==='fut'&&[.5,1.5,2.5,3.5].includes(+line))continue;
    const odds=items.map(v=>decOdds(v.oran)),sum=items.reduce((a,v)=>a+1/v.oran,0);
    const complete=items.length>=2&&items.every(v=>Number.isFinite(v.oran)&&v.oran>1);
    const probs=complete?items.map(v=>(1/v.oran)/sum):items.map(()=>NaN);
    const meta=items.map(v=>v.value).join(' · ');
    const suffix=[prefix,line].filter(Boolean).join(' ');
    out.push(market(category+' · '+bn+(suffix?' '+suffix:''),probs,odds,meta+' · '+(book.provider||'Kaynak'),'Piyasa'));
   }
  }
 }
 return out;
};
function build(m,MX){
 const out=[],live=!!MX.lv?.(m),L=live?MX.skor?.(m):null,od=MX.ORAN?.[m.id]||{},names=[MX.T?.[m.h]?.[0]||'Ev sahibi',MX.T?.[m.a]?.[0]||'Deplasman'];
 let p=(live?(Array.isArray(L?.p)?L.p:[]):(m.p||[])).map(v=>Number(v)/100);
 if(p.length===3&&p.every(Number.isFinite)){const twoWay=['bas','ame','hok','vol','ten'].includes(m.s),oo=oddsFor(od,'win');out.push(market('Maç kazananı',twoWay?[p[0],p[2]]:p,twoWay&&oo.length===3?[oo[0],oo[2]]:oo,twoWay?names.join(' · '):names.join(' – ')));if(m.s==='fut'){out.push(market('Çifte şans',[p[0]+p[1],p[1]+p[2],p[0]+p[2]],[], '1X · X2 · 12'))}}
 if(m.s==='fut'&&Array.isArray(m.l)&&m.l.length===2&&(!live||Number.isFinite(+L?.min))){
   let lh=Math.max(.02,+m.l[0]||0),la=Math.max(.02,+m.l[1]||0),sh=0,sa=0;
   if(live&&Array.isArray(L?.s)&&L.s.length===2){sh=+L.s[0]||0;sa=+L.s[1]||0;const mins=Number(L.min);if(Number.isFinite(mins)){const remain=Math.max(.01,(90-mins)/90);lh*=remain;la*=remain}}
   const d=goalDist(lh,la,sh,sa);
   for(const n of [.5,1.5,2.5,3.5]){const over=d.over(n);out.push(market(n+' gol üst/alt',[over,1-over],n===od.total?.line?oddsFor(od,'total'):[], 'Üst · Alt'))}
   out.push(market('Karşılıklı gol',[d.b,1-d.b],[], 'Var · Yok'));
 }
 const totalMean=Number(MX.TO?.[m.id]??MX.MTOTAL?.[m.id]);
 const margin=Number(MX.MU?.[m.id]),sig=Number(MX.MSIG?.[m.id]);
 if(['bas','ame','hok'].includes(m.s)&&Number.isFinite(totalMean)&&totalMean>0&&(!live||Number.isFinite(+L?.min))){
   let mean=totalMean,elapsed=0,score=0;
   if(live&&Array.isArray(L?.s)){score=(+L.s[0]||0)+(+L.s[1]||0);elapsed=Math.max(0,Math.min(.98,(+L.min||0)/({bas:48,ame:60,hok:60}[m.s])));mean=score+Math.max(0,totalMean*(1-elapsed))}
   const line=od.total?.line;
   if(Number.isFinite(+line)){const sd={bas:18,ame:14,hok:2.8}[m.s],over=1-cdf((+line+.5-mean)/sd);out.push(market('Maç toplamı '+line+' üst/alt',[over,1-over],oddsFor(od,'total'),'Model toplamı '+mean.toFixed(1)))}
 }
 if(['bas','ame','hok'].includes(m.s)&&Number.isFinite(margin)&&Number.isFinite(sig)&&sig>0&&od.spread&&(!live||Number.isFinite(+L?.min))){
   let mu=margin;if(live&&Array.isArray(L?.s))mu=(+L.s[0]||0)-(+L.s[1]||0)+margin*Math.max(0,1-(+L.min||0)/({bas:48,ame:60,hok:60}[m.s]));
   const line=+od.spread.line,home=1-cdf((line+.5-mu)/sig);out.push(market('Handikap '+line,[home,1-home],oddsFor(od,'spread'),'Ev · Dep'));
 }
 out.push(...rawMarkets(od,m));
 return out;
}
function render(){
 const MX=window.MX,host=$('trd');if(!MX||!host)return;
 let box=$('mx-market-panel');if(!box){box=document.createElement('section');box.id='mx-market-panel';box.className='mxmp';host.before(box)}
 const active=MX.view?.()==='mac',m=active?MX.cur?.():null;
 if(!m){box.hidden=true;return}box.hidden=false;
 const items=build(m,MX),L=MX.lv?.(m)?MX.skor?.(m):null;
 const head='<div class="mxmp-head"><div><b>Maç pazarları</b><small>'+esc(label(m))+(L?' · CANLI':' · MAÇ ÖNCESİ')+'</small></div><span>Model olasılıkları</span></div>';
 if(!items.length){box.innerHTML=head+'<p class="mxmp-empty">Bu maç için hesaplanabilir ek pazar verisi henüz yok. Tahmin uydurulmadı.</p>';return}
 box.innerHTML=head+'<div class="mxmp-grid">'+items.map(x=>'<article class="mxmp-item"><b>'+esc(x.name)+'</b><small class="mxmp-source">'+esc(x.source==='Piyasa'?'Oranlardan hesaplanan piyasa olasılığı':'Model olasılığı')+'</small><div class="mxmp-values">'+x.p.map((v,i)=>'<span><strong>'+pct(v)+'</strong><small>'+esc((x.meta||'').split(' · ')[i]||(['1','X','2'][i]||''))+(x.odds?.[i]?' · '+x.odds[i]+' oran':'')+'</small></span>').join('')+'</div></article>').join('')+'</div><p class="mxmp-foot">Model yüzdeleri ile oranlardan hesaplanan piyasa olasılıkları ayrı gösterilir. Korner, kart, oyuncu, set ve periyot pazarları yalnızca kaynakta gerçek oran bulunduğunda listelenir.</p>';
}
const css=document.createElement('style');css.textContent='.mxmp{margin:18px 0 22px;padding:16px;border-radius:22px;background:linear-gradient(145deg,#14264b,#101827);border:1px solid #4779d866;color:#f3f6ff}.mxmp[hidden]{display:none}.mxmp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.mxmp-head b{display:block;font-size:19px}.mxmp-head small,.mxmp-head>span,.mxmp-foot,.mxmp-empty{font-size:12px;color:#aebddd}.mxmp-head>span{white-space:normal;text-align:right;line-height:1.3}.mxmp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.mxmp-item{min-width:0;padding:12px;border-radius:15px;background:#ffffff0c;border:1px solid #ffffff13}.mxmp-item>b{font-size:13px;line-height:1.35;display:block;margin-bottom:4px;overflow-wrap:anywhere}.mxmp-source{display:block;margin-bottom:8px;font-size:10px;color:#9fb7da}.mxmp-values{display:flex;gap:9px;flex-wrap:wrap}.mxmp-values span{min-width:40px;display:grid;gap:2px}.mxmp-values strong{font-size:18px;color:#83aaff;font-variant-numeric:tabular-nums}.mxmp-values small{font-size:10px;color:#b9c5dc}.mxmp-foot{margin:12px 0 0;line-height:1.45}.mxmp-empty{margin:0;line-height:1.5}@media(max-width:390px){.mxmp{padding:13px}.mxmp-grid{grid-template-columns:1fr;gap:7px}.mxmp-item{padding:11px}}';document.head.append(css);
let last='';const tick=()=>{try{const m=window.MX?.cur?.(),key=(window.MX?.view?.()==='mac'?(m?.id||'')+':'+(window.MX?.lv?.(m)?JSON.stringify(window.MX.skor?.(m)):m?.p?.join(',')):'');if(key!==last){last=key;render()}}catch(e){}};document.addEventListener('click',e=>{if(e.target.closest('[data-m],#bk,[data-v="tara"],[data-v="cn"]'))setTimeout(tick,80)});new MutationObserver(tick).observe(document.body,{subtree:true,childList:true});setInterval(tick,5000);tick();
})();