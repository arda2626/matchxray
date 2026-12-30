// kupon.json: her günün kuponları. Bir gün başlayınca (Türkiye saatiyle 06.00) o günün kuponları donar, sonra değişmez; böylece sonuçları dürüstçe sayılır.
// Gün, sabah 06.00'dan ertesi sabah 06.00'ya kadardır; gece oynanan Amerika maçları aynı güne girer. node kupon.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal,Fi,SS} from './hesap.mjs';
import {KABA,DK,SPO} from './ligler.mjs';
import {kupYaz} from './iy.mjs';
import {riskKur} from './risk.mjs';
import {sec,SINIR,BUYUK,BILINEN,ALT_,ALT_P,ALT_F,ORANLI,oranSec} from './secim.mjs';
import {oranGruplari} from './market-secim.mjs';
import {buildSystemPool} from './sistem-havuzu.mjs';
const V=oku(),F='kupon.json',E=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{G:{}},now=Date.now(),GUN=864e5,gun=t=>new Date(+t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),bu=gun(now),M=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&m.t>now+10*6e4);
// KURAL (kullanıcı, 25 Aralık 2026): 2 maçlık kupon en az 1,50; 3 ve daha çok maçlık en az 2,00 denk oran. Bilinen ligler ve geçmişi güvenilir çıkan alt ligler (secim.mjs); haber araştırmasında riskli çıkan maç alınmaz.
// Bir yıllık deneme (246 gün): 2 maçlıklar %67, 3 maçlıklar %50 tuttu; yazılan ihtimalle aynı. NBA ve EuroLeague oynanan her gün o ligin kuponu olur
const js=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},NOT=js('zincir-not.json'),risk=riskKur(V,js('takim.json').S||{},js('ara.json')),taze=m=>{const n=NOT[m.id];return n&&now-n.at<48*36e5?n:null};
// Tekli seçimde gerçek oran en az 1,30; kombin ayaklarında en az 1,25.
const TEKU=.8;
// Yalnızca son 3 saatte alınmış gerçek sağlayıcı fiyatları kullanılabilir.
const fiyat=(m,k)=>{const o=V.ORAN?.[m.id];if(!o||!Number.isFinite(o.updatedAt)||now-o.updatedAt>3*36e5||now-o.updatedAt< -5000)return null;
  if(/^[012]$/.test(k))return o.moneyline?.[+k]??null;
  if(k==='d0'||k==='d2'||k==='kg'){const all=(o.markets||[]).flatMap(b=>Object.entries(b.bets||{}).filter(([name])=>k==='kg'?/both teams to score|btts/i.test(name):/double.?chance/i.test(name)).flatMap(([,values])=>values||[]));const ok=v=>{const z=String(v.value||'').toLowerCase().replace(/\s+/g,' ').trim();return k==='kg'?z==='yes':k==='d0'?['1x','home or draw','home/draw'].includes(z):['x2','draw or away','draw/away'].includes(z)};return all.filter(v=>ok(v)&&Number(v.oran)>1).reduce((a,v)=>Math.max(a,Number(v.oran)),0)||null}
  if(/^[HA][+-]\d+(?:\.\d+)?$/.test(k)){const line=+k.slice(1),side=k[0]==='H'?'home':'away',target=side+' '+(line>=0?'+':'')+line.toFixed(1),prices=[];if(o.spread){const actual=k[0]==='H'?+o.spread.line:-+o.spread.line,v=k[0]==='H'?o.spread.home:o.spread.away;if(Math.abs(actual-line)<.01&&Number.isFinite(v))prices.push(v)}const vals=(o.markets||[]).flatMap(b=>Object.entries(b.bets||{}).filter(([n])=>/spread|handicap|point/i.test(n)).flatMap(([,v])=>v||[]));for(const v of vals)if(String(v.value||'').toLowerCase().replace(/\s+/g,' ').trim()===target&&Number(v.oran)>1)prices.push(Number(v.oran));return prices.length?Math.max(...prices):null}
  let line,side;if(k==='ust'){line=2.5;side='over'}else if(/^o\d$/.test(k)){line=+k[1]+.5;side='over'}else if(/^a\d$/.test(k)){line=+k[1]+.5;side='under'}else if(/^[UA]\d+(?:\.\d+)?$/.test(k)){line=+k.slice(1);side=k[0]==='U'?'over':'under'}else return null;
  if(o.total&&Math.abs(+o.total.line-line)<.01&&Number.isFinite(o.total[side]))return o.total[side];
  const names=(o.markets||[]).flatMap(b=>Object.entries(b.bets||{}).filter(([name])=>m.s==='fut'?/goal.*over|over.*goal|total.*goal|over.?under/i.test(name):/over.?under|total points|total/i.test(name)).flatMap(([,values])=>values||[]));
  const target=side+' '+line.toFixed(1);return names.filter(v=>String(v.value||'').toLowerCase().replace(/\s+/g,' ').trim()===target&&Number(v.oran)>1).reduce((best,v)=>Math.max(best,Number(v.oran)),0)||null;
};
const spread_=L=>L.flatMap(m=>{const o=V.ORAN?.[m.id],mu=V.MU?.[m.id],sig=V.MSIG?.[m.id];if(!o||!Number.isFinite(mu)||!Number.isFinite(sig)||sig<=0)return[];const lines=new Set();if(Number.isFinite(+o.spread?.line))lines.add(+o.spread.line);for(const b of o.markets||[])for(const[name,values]of Object.entries(b.bets||{}))if(/spread|handicap|point/i.test(name))for(const v of values||[]){const z=String(v.value||'').replace(/[()]/g,'').trim().match(/^(home|away)\s*([+-]\d+(?:\.\d+)?)$/i);if(z){const n=+z[2];lines.add(z[1].toLowerCase()==='home'?n:-n)}}const out=[];for(const line of lines){if(Math.abs(Math.abs(line)%1-.5)>.001)continue;const away=-line,p=Fi((mu+line)/sig),hk='H'+(line>=0?'+':'')+line,ak='A'+(away>=0?'+':'')+away,ho=fiyat(m,hk),ao=fiyat(m,ak);for(const x of[{id:m.id,s:m.s,m,k:hk,p,oran:ho,q:p-.04},{id:m.id,s:m.s,m,k:ak,p:1-p,oran:ao,q:1-p-.04}])if(Number.isFinite(x.oran)&&x.oran>=1.25&&x.p>0&&x.p<1)out.push(x)}return out});
const modelP=(m,k)=>{if(m.s==='bas'){const id=m.id,mu=V.MU?.[id],sig=V.MSIG?.[id],total=V.MTOTAL?.[id];if((k==='0'||k==='2')&&Number.isFinite(mu)&&Number.isFinite(sig)&&sig>0){const p=Fi(mu/sig);return k==='0'?p:1-p}if(/^[UA]\d+(?:\.\d+)?$/.test(k)&&Number.isFinite(total)&&Number.isFinite(SS[m.lg])){const p=Fi((total-+k.slice(1))/SS[m.lg]);return k[0]==='U'?p:1-p}}return ihtimal(m,k)};
function kur(L){L=L.filter(m=>(BILINEN.has(m.lg)||ALT_.has(m.lg)&&(m.s!=='fut'||V.PZ?.[m.id]))&&taze(m)?.o!=='riskli');const kul={},O=[],fut=m=>m.s==='fut',w2=['0','2'],hep=m=>fut(m)?['0','2','d0','d2','kg','o1','a3']:w2,
    // sıralama ölçüsü: ihtimal, büyük lig, son maçların tahmini desteklemesi, haber araştırması
    ada=(f,ks)=>L.filter(m=>f(m)&&!kul[m.id]).flatMap(m=>ks(m).map(k=>{const p=modelP(m,k),oran=fiyat(m,k),r=p>=.6?risk(m,k,p).ort:0,n=taze(m);if(oran==null||oran<1.25)return null;if(ALT_.has(m.lg)&&(p<ALT_P||r<ALT_F))return null;return{id:m.id,s:m.s,m,k,p,oran,q:p+(BUYUK.has(m.lg)?.05:BILINEN.has(m.lg)?.03:0)+(r?.25*(r-.72):-.02)+(n?.k===k&&n.o==='uygun'?.05:0)-(kul[m.id]?.08:0)}}).filter(Boolean)),
    yaz=(c,l)=>{if(!l?.length)return;const oranToplam=l.reduce((a,o)=>a*(Number.isFinite(o.oran)?o.oran:0),1),pToplam=l.reduce((a,o)=>a*o.p,1),deger=pToplam*oranToplam-1,minToplam=l.length===1?1.30:l.length===2?1.50:2.00;if(l.some(o=>!Number.isFinite(o.oran)||o.oran<(l.length===1?1.30:1.25))||oranToplam<minToplam||deger<.025)return;const i=l.map(o=>o.id+o.k).sort().join();if(O.some(x=>x.i===i))return;for(const o of l)kul[o.id]=(kul[o.id]||0)+1;l=[...l].sort((a,b)=>a.m.t-b.m.t);const z=new Set(l.map(o=>o.s));O.push({i,c,s:z.size>1?'mix':[...z][0],oranToplam:+oranToplam.toFixed(3),beklenenGetiri:+(deger*100).toFixed(2),l:l.map(o=>({id:o.id,k:o.k,p:+o.p.toFixed(3),oran:o.oran}))});return true},
    // NBA / EuroLeague: iki güçlü taraf 1,50'yi tutturmuyorsa toplam sayı da katılır, yine en az iki maç olur. O gün tek maç varsa tek maç
    say_=l=>[...l.flatMap(m=>m.n?[-9,-6,-3,3,6,9].map(d=>{const x=Math.floor(m.n.t)+d+.5,k=(d<0?'U':'A')+x,oran=fiyat(m,k);return oran==null||oran<1.25?null:{id:m.id,s:m.s,m,k,p:modelP(m,k),oran}}):[]).filter(Boolean),...spread_(l)].map(o=>({...o,q:o.p-.04})),
    lig2=(c,g)=>{const l=L.filter(m=>m.lg===g);if(!l.length)return;const A=[...l.flatMap(m=>w2.map(k=>{const p=modelP(m,k),oran=fiyat(m,k);return oran==null||oran<1.25?null:{id:m.id,s:m.s,m,k,p,oran,q:p}}).filter(Boolean)),...say_(l)].filter(o=>o.p>=.55);if(l.length<2){yaz(c,A.filter(o=>o.p<=SINIR(2)).sort((a,b)=>b.q-a.q).slice(0,1));return}
      let b=null;for(const x of A)for(const y of A){if(x.id>=y.id)continue;const p=x.p*y.p,q=x.q*y.q;if(p<=SINIR(2)&&(!b||q>b.q))b={q,l:[x,y]}}yaz(c,b?.l)};
  // 28 Aralık 2026 kullanıcı kuralı: düşük / orta / yüksek oran gruplarının her birinde günlük 10 tahmin hedeflenir. Yalnızca güncel gerçek oranı ve en az %2,5 pozitif model beklentisi olan maçlar kullanılır; veri yetmezse sayı tamamlanmaz.
  // 27 Aralık 2026: tek maçlar en az 1,25, iki maçlılar en az 1,50 ve NBA / EuroLeague ile birlikte günde dört tane
  // Önce bilinen ligler; yetmezse bilinen liglerin başka listede geçen maçları; alt lig en son çare (kullanıcı: yalnız bilinen ligler)
  const TK=new Set,tekler=(n,alt,f=m=>BILINEN.has(m.lg),tek=0)=>{const say=()=>O.filter(x=>/^tek\d*$/.test(x.c)&&x.l.length===1).length;if(say()>=n)return;const y={...kul};if(tek)for(const i in kul)if(!TK.has(i))delete kul[i];const A=[...ada(f,hep),...spread_(L.filter(f))].filter(o=>o.p>=alt&&+o.p.toFixed(3)<=TEKU&&o.oran>=1.30).map(o=>({...o,q:o.p+(taze(o.m)?.k===o.k&&taze(o.m).o==='uygun'?.03:0)})).sort((a,b)=>b.q-a.q);Object.assign(kul,y);for(const o of A){if(say()>=n)return;if(TK.has(o.id)||!tek&&kul[o.id])continue;if(yaz('tek'+(TK.size?TK.size+1:''),[o]))TK.add(o.id)}};
  tekler(1,.76);
  const TR={ust:'u',a2:'a',a3:'a',kg:'k',0:'w',2:'w',d0:'w',d2:'w'},hz=l=>l.map(o=>({...o,q:o.p*(BUYUK.has(o.m.lg)?1.03:1)*(taze(o.m)?.k===o.k&&taze(o.m).o==='uygun'?1.03:1)*(kul[o.id]?.88:1)})),A=L.filter(m=>fut(m)&&BILINEN.has(m.lg)&&V.PZ?.[m.id]).flatMap(m=>Object.keys(TR).map(k=>{const oran=fiyat(m,k);return oran==null||oran<1.25?null:{id:m.id,s:'fut',t:TR[k],m,k,p:modelP(m,k),oran}}).filter(Boolean)),W=[...L.filter(m=>BILINEN.has(m.lg)).flatMap(m=>w2.map(k=>{const oran=fiyat(m,k);return oran==null||oran<1.25?null:{id:m.id,s:m.s,t:'w',m,k,p:modelP(m,k),oran}}).filter(Boolean)),...spread_(L.filter(m=>BILINEN.has(m.lg)))],
    // az maçlı günde öbür sporların kazananları da katılır; yine en az bir gol tahmini aranır, o da yoksa yalnız kazananlar
    KW={o2:['wu','wa','wk','ww'],o3:['uaw','ukw','akw','uww','aww','kww','www'],o5:['uaww','ukww','akww','uwww','awww','kwww','wwww']},oranli=c=>yaz(c,oranSec(ORANLI[c],hz(A))||oranSec({...ORANLI[c],K:KW[c]},hz(W.concat(A.filter(o=>o.t!=='w')))));
  oranli('o2');
  for(const[c,g]of[['nba','nb'],['elk','el']])yaz(c,sec(ada(m=>m.lg===g,()=>w2),2)||sec(ada(m=>m.lg===g,()=>w2),2,0,.68))||lig2(c,g);
  // iki maçlılar (en az 1,50): NBA ve EuroLeague ile birlikte dört tane olana kadar. Önce boştaki maçlar; yetmezse başka listede geçen maçlar
  for(const c of['gun','gun2','gun3','gun4']){if(O.filter(x=>x.l.length===2&&x.c!=='o2').length>=4)break;const b=f=>{const y={...kul};if(f)for(const i in kul)delete kul[i];const a=ada(m=>BILINEN.has(m.lg),hep).map(o=>({...o,q:o.q-(y[o.id]||0)*.04}));Object.assign(kul,y);return a},d=a=>{const v=O.map(x=>x.i);let l=a;for(let t=0;t<6;t++){const z=sec(l,2)||sec(l,2,0,.6);if(!z)return null;if(!v.includes(z.map(o=>o.id+o.k).sort().join()))return z;l=l.filter(o=>!(o.id===z[0].id&&o.k===z[0].k))}return null};const p=l=>l?l[0].p*l[1].p:0,x=d(b(0)),y=d(b(1));yaz(c,p(y)>p(x)+.05?y:x)}
  {const g=O.filter(x=>/^gun/.test(x.c)),p=x=>x.l[0].p*x.l[1].p;g.sort((a,b)=>p(b)-p(a)).forEach((x,i)=>x.c='gun'+(i?i+1:''))}
  oranli('o3');oranli('o5');
  tekler(10,.74);tekler(10,.74,m=>BILINEN.has(m.lg),1);tekler(10,.76,()=>1);tekler(10,.62,()=>1,1);
  // Oran grupları: mevcut kuponlardan bağımsız biçimde günün tüm uygun maçlarını tara.
  const eskiKul={...kul};for(const id in kul)delete kul[id];
  const tierA=[...ada(m=>BILINEN.has(m.lg),hep),...spread_(L.filter(m=>BILINEN.has(m.lg)))];
  Object.assign(kul,eskiKul);
  // futbol adayı: bilinen lig, güncel fiyat ve iki takımın son maçları tahmini ortalama en az %60 desteklemeli
  const futA=tierA.filter(o=>o.s==='fut'&&(o.p<.45||risk(o.m,o.k,o.p).ort>=.6));
  for(const g of oranGruplari(tierA,{limit:10,futbol:futA}))g.picks.forEach((p,i)=>{
    const l=[...p.legs].sort((a,b)=>a.m.t-b.m.t),imza=l.map(o=>o.id+o.k).sort().join();
    if(O.some(x=>x.i===imza))return;
    const sporlar=new Set(l.map(o=>o.s));
    O.push({i:imza,c:g.key+(i+1),s:sporlar.size>1?'mix':[...sporlar][0],oranToplam:+p.oran.toFixed(3),beklenenGetiri:+(p.edge*100).toFixed(2),l:l.map(o=>({id:o.id,k:o.k,p:+o.p.toFixed(3),oran:o.oran}))});
  });
  const SR=['tek','gun','gun2','gun3','gun4','nba','elk','o2','o3','o5'],si=c=>c.startsWith('dusuk')?0:c.startsWith('orta')?1:c.startsWith('yuksek')?2:SR.includes(c)?3+SR.indexOf(c):10+ +(c.match(/\d+$/)?.[0]||0);return O.sort((a,b)=>si(a.c)-si(b.c)).map(({i,...x})=>x)}
const anh=l=>l.map(o=>o.id+o.k).sort().join(),PAY=new Set(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')).map(x=>anh(x.l||[])):[]);
const gunler=[...new Set(M.map(m=>gun(m.t)))].sort().filter(g=>+new Date(g)<+new Date(bu)+8*GUN);let n=0;
const istSaat=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',hourCycle:'h23'}).format(now)),tierSurum=1,gecis=Number(E.TIER_VERSION||0)<tierSurum;
// oranı sınırın altında kalan tek bir tahmin bütün veri güncellemesini durdurmaz: o tahmin atlanır, uyarı yazılır
const dusukO=(x,g)=>{const b=x.l.reduce((a,o)=>a*o.p,1)>(x.l.length>1?SINIR(x.l.length)+.002:TEKU);if(b)console.log('::warning::oranı düşük tahmin atlandı: '+g+' '+x.c);return b};
for(const g of gunler){
  const mevcut=E.G[g]||[];
  if(mevcut.length&&g<bu)continue;
  // Bugün 06.00 sonrasında geçmişe dönük seçimleri değiştirmeyiz; yalnız eksik günlük oran gruplarını tamamlarız.
  // Her grupta en fazla 10 kayıt tutulur; yeni kayıtlar yalnızca yeni maç/market imzasıyla eklenir.
  if(mevcut.length&&g===bu&&istSaat>=6&&!gecis){
    const aday=kur(M.filter(m=>gun(m.t)===g)),k=[...mevcut];
    for(const x of aday){
      const grup=/^(dusuk|orta|yuksek)\d+$/.exec(x.c)?.[1];
      if(!grup)continue;
      if(k.filter(q=>q.c.startsWith(grup)).length>=10)continue;
      if(k.some(q=>anh(q.l)===anh(x.l)))continue;
      if(dusukO(x,g))continue;
      k.push(x);n++;
    }
    E.G[g]=k;continue;
  }
  const pay=mevcut.filter(x=>PAY.has(anh(x.l))||(g===bu&&gecis));
  const aday=kur(M.filter(m=>gun(m.t)===g));
  const k=[...pay,...aday.filter(x=>!pay.some(q=>anh(q.l)===anh(x.l))&&!dusukO(x,g))];
  if(k.length){E.G[g]=k;n+=k.length}else delete E.G[g]
}
// maçı listeden çıkan ya da 42 günden eski kupon silinir
const ID=new Set(V.M.map(m=>m[0]));for(const g in E.G){if(+new Date(g)<now-42*GUN){delete E.G[g];continue}if(g>bu){E.G[g]=E.G[g].filter(x=>x.l.every(o=>ID.has(o.id)));if(!E.G[g].length)delete E.G[g]}}
// Sistem havuzu, normal kupon motorundan ayrı özel market katmanıdır.
E.SYS??={};
for(const g of gunler){if(+new Date(g)<+new Date(bu))continue;E.SYS[g]=buildSystemPool(M.filter(m=>gun(m.t)===g),{now});}
for(const g of Object.keys(E.SYS))if(+new Date(g)<now-42*GUN)delete E.SYS[g];
E.TIER_VERSION=tierSurum;kupYaz(E);console.log(`Kupon: ${Object.keys(E.G).length} gün, ${n} kupon yazıldı`);
