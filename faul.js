// FAUL DURUMU (kullanıcı isteği, 2 Ocak 2027): basketbolda takımların bu bölümdeki ve maçtaki faulleri, bonus durumu.
// Bölüm faulleri canlı istatistik kaynağından (ASV.BO), yoksa olay akışından (SAHNE_F); NBA'da bonus ESPN'in resmî durumundan okunur. Kaynakta olmayan yazılmaz
(()=>{const say=(o,i)=>{const v=parseInt(o?.[i]);return Number.isFinite(v)?v:null};
/* saf hesap, testi faul.test.mjs. B: [[bölüm adı, [[ad, ev, dep]]]], T: toplam [ev, dep], q: oynanan bölüm (1...), D: ESPN durumu, nba: bonus yalnız D'den, hak: bonustan önceki faul hakkı (null: kural bilinmiyor) */
const FAUL={oku(B,ad){/* birden çok uzatma tek satırda toplanır */const G={};for(const[q,a,b]of(B||[]).map(([p,L])=>{const x=(L||[]).find(q=>q[0]===ad);return[/OT|ET/i.test(p)?5:parseInt(p)||0,say(x,1),say(x,2)]}).filter(x=>x[0]&&x[1]!=null&&x[2]!=null)){const r=G[q]??=[q,0,0];r[1]+=a;r[2]+=b}return Object.values(G)},
  hesap({B=[],T=null,q=0,canli=false,D=null,nba=false,hak=4}){const S=B.filter(x=>x[0]).sort((a,b)=>a[0]-b[0]),top=T&&T[0]!=null&&T[1]!=null?T:S.length?[1,2].map(i=>S.reduce((a,x)=>a+x[i],0)):null,d=D&&[D.homeFouls,D.awayFouls].every(x=>x&&Number.isFinite(x.teamFoulsCurrent))&&D.homeFouls.teamFouls+D.awayFouls.teamFouls>0?[D.homeFouls,D.awayFouls]:null;
    if(!S.length&&!d)return top?{S,top,su:null,bonus:null}:null;
    let su=null,bonus=null;if(canli&&q){const c=S.find(x=>x[0]===q);su=d?d.map(x=>x.teamFoulsCurrent):c?[c[1],c[2]]:S.length>=q-1?[0,0]:null;
      // bonus: rakibin bir sonraki faulünde serbest atış var demektir. kalan: bonusa kaç faul var
      if(d){const k=d.map(x=>x.bonusState&&x.bonusState!=='NONE');bonus=[0,1].map(i=>{const g=d[1-i].foulsToGive;return k[i]||g===0?0:Number.isFinite(g)?g:null})}
      else if(!nba&&hak&&su){/* uzatmadaki fauller son çeyreğe eklenir */const e=q>4?S.find(x=>x[0]===4):null,f=i=>su[i]+(e?e[i+1]:0);bonus=[0,1].map(i=>Math.max(0,hak-f(1-i)))}}
    return{S,top,su,bonus}}};
if(typeof module!=='undefined')module.exports=FAUL;if(typeof window==='undefined')return;window.FAUL=FAUL;
const X=window.MX;if(!X)return;const e=X.esc,DR={};let z=0;
const nba_=m=>/^basketball\/(nba|wnba|nba-)/.test(X.YOL[m.lg]||''),ncE=m=>/NCAA/.test(X.LG[m.lg]||'')&&!/Kadın/.test(X.LG[m.lg]||''),
  bol=m=>{const d=String(X.skor(m)?.d||'');return/uzatma|uz\b/i.test(d)?5:/devre arası/i.test(d)?ncE(m)?1:2:parseInt(d)||0},
  html=m=>{const c=X.lv(m),q=bol(m),A=window.ASV,T=A?.ST?.[m.id]?.find(x=>x[0]==='Faul'),B0=FAUL.oku(A?.BO?.[m.id],'Fouls'),B=B0.length?B0:window.SAHNE_F?.(m)||[],R=FAUL.hesap({B,T:T?[say(T,1),say(T,2)]:null,q,canli:c,D:c?DR[m.id]?.v:null,nba:nba_(m),hak:ncE(m)?null:4});if(!R?.top)return'';
    const k=[m.h,m.a],yr=ncE(m),ad=i=>i>4?'Uzatma':yr?i+'. yarı':i+'. çeyrek',kol=[...(yr?[1,2]:[1,2,3,4]),...(q>4||R.S.some(x=>x[0]>4)?[5]:[])];
    return`<div class="cvh flh"><h3>Faul durumu</h3>${R.bonus&&window.V4?.bi?V4.bi('bonus'):''}</div><div class="cv flk" style="${X.duo(m)}">${R.su?`<p class="fls">${ad(q)}</p><div class="fl2">${k.map((t,i)=>{const b=R.bonus?.[i];return`<div class="${b===0?'on':''}"><span>${X.shirt(t)}<b>${e(X.T[t][0])}</b></span><p><strong>${R.su[i]}</strong> <small>faul yaptı</small></p>${b==null?'':b===0?'<em>Bonusta</em>':`<em class="y">Bonusa ${b} faul var</em>`}</div>`}).join('')}</div>`:''}
    <table class="csq flt"><tr><th></th>${R.S.length?kol.map(i=>`<td class="${c&&i===q?'su':''}">${i>4?'U':i}</td>`).join(''):''}<td>Toplam</td></tr>${k.map((t,i)=>`<tr><th><i style="background:var(--${i?'a':'h'}b)"></i>${e(X.T[t][0])}</th>${R.S.length?kol.map(j=>{const x=R.S.find(x=>x[0]===j);return`<td class="${c&&j===q?'su':''}">${x?x[i+1]:c&&j===q&&R.su?R.su[i]:'-'}</td>`}).join(''):''}<td><b>${R.top[i]}</b></td></tr>`).join('')}</table>${R.su&&R.S.some(x=>x[0]===q&&(x[1]!==R.su[0]||x[2]!==R.su[1]))?'<p class="ckn">Hücum faulleri toplamda sayılır, bonusa sayılmaz.</p>':''}</div>`};
async function tur(){const m=X.cur(),K=document.querySelectorAll('.flb');if(!K.length)return;const ac=X.view()==='mac'&&m?.s==='bas'&&X.started(m)&&/^(ozet|ist)$/.test(X.tab());
  if(ac&&X.lv(m)&&!document.hidden){const y=X.YOL[m.lg]||'',i=X.kod(m),d=DR[m.id]??={t:0};if(/^basketball\//.test(y)&&i&&Date.now()-d.t>9e3){d.t=Date.now();const L=y.split('/')[1];fetch(`https://sports.core.api.espn.com/v2/sports/basketball/leagues/${L}/events/${i}/competitions/${i}/situation`,{cache:'no-store',referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():null).then(v=>{if(v){d.v=v;d.z=Date.now()}}).catch(()=>{})}
    /* iki dakikadır yenilenmeyen bonus bilgisi gösterilmez */if(d.v&&Date.now()-d.z>12e4)d.v=null}
  const h=ac?html(m):'';for(const k of K)if(k._h!==h){k._h=h;k.innerHTML=h}}
setInterval(tur,1500);window.FAULT=tur})();
