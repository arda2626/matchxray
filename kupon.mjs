// kupon.json: her günün kuponları. Bir gün başlayınca (Türkiye saatiyle 06.00) o günün kuponları donar, sonra değişmez; böylece sonuçları dürüstçe sayılır.
// Gün, sabah 06.00'dan ertesi sabah 06.00'ya kadardır; gece oynanan Amerika maçları aynı güne girer. node kupon.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal} from './hesap.mjs';
import {KABA,DK,SPO} from './ligler.mjs';
import {kupYaz} from './iy.mjs';
import {riskKur} from './risk.mjs';
import {sec,SINIR,BUYUK,BILINEN,ALT_,ALT_P,ALT_F,ORANLI,oranSec} from './secim.mjs';
const V=oku(),F='kupon.json',E=existsSync(F)?JSON.parse(readFileSync(F,'utf8')):{G:{}},now=Date.now(),GUN=864e5,gun=t=>new Date(+t-3*36e5).toISOString().slice(0,10),bu=gun(now),M=maclar(V).filter(m=>!SPO[m.lg]&&(!(V.KUP||[]).includes(m.lg)||DK.has(m.lg)&&V.PZ?.[m.id])&&(!KABA.includes(m.lg)||V.PZ?.[m.id])&&!V.R[m.id]&&m.t>now+10*6e4);
// KURAL (kullanıcı, 25 Aralık 2026): 2 maçlık kupon en az 1,50; 3 ve daha çok maçlık en az 2,00 denk oran. Bilinen ligler ve geçmişi güvenilir çıkan alt ligler (secim.mjs); haber araştırmasında riskli çıkan maç alınmaz.
// Bir yıllık deneme (246 gün): 2 maçlıklar %67, 3 maçlıklar %50 tuttu; yazılan ihtimalle aynı. NBA ve EuroLeague oynanan her gün o ligin kuponu olur
const js=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},NOT=js('zincir-not.json'),risk=riskKur(V,js('takim.json').S||{},js('ara.json')),taze=m=>{const n=NOT[m.id];return n&&now-n.at<48*36e5?n:null};
function kur(L){L=L.filter(m=>(BILINEN.has(m.lg)||ALT_.has(m.lg)&&(m.s!=='fut'||V.PZ?.[m.id]))&&taze(m)?.o!=='riskli');const kul={},O=[],fut=m=>m.s==='fut',w2=['0','2'],hep=m=>fut(m)?['0','2','d0','d2','o1','a3']:w2,
    // sıralama ölçüsü: ihtimal, büyük lig, son maçların tahmini desteklemesi, haber araştırması
    ada=(f,ks)=>L.filter(m=>f(m)&&!kul[m.id]).flatMap(m=>ks(m).map(k=>{const p=ihtimal(m,k),r=p>=.6?risk(m,k,p).ort:0,n=taze(m);if(ALT_.has(m.lg)&&(p<ALT_P||r<ALT_F))return null;return{id:m.id,s:m.s,m,k,p,q:p+(BUYUK.has(m.lg)?.05:BILINEN.has(m.lg)?.03:0)+(r?.25*(r-.72):-.02)+(n?.k===k&&n.o==='uygun'?.05:0)-(kul[m.id]?.08:0)}}).filter(Boolean)),
    yaz=(c,l)=>{if(!l?.length)return;const i=l.map(o=>o.id+o.k).sort().join();if(O.some(x=>x.i===i))return;for(const o of l)kul[o.id]=(kul[o.id]||0)+1;l=[...l].sort((a,b)=>a.m.t-b.m.t);const z=new Set(l.map(o=>o.s));O.push({i,c,s:z.size>1?'mix':[...z][0],l:l.map(o=>({id:o.id,k:o.k,p:+o.p.toFixed(3)}))});return true},
    // NBA / EuroLeague: iki güçlü taraf 1,50'yi tutturmuyorsa toplam sayı da katılır, yine en az iki maç olur. O gün tek maç varsa tek maç
    say_=l=>l.flatMap(m=>m.n?[-9,-6,-3,3,6,9].map(d=>{const x=Math.floor(m.n.t)+d+.5,k=(d<0?'U':'A')+x;return{id:m.id,s:m.s,m,k,p:ihtimal(m,k)}}):[]).map(o=>({...o,q:o.p-.04})),
    lig2=(c,g)=>{const l=L.filter(m=>m.lg===g);if(!l.length)return;const A=[...l.flatMap(m=>w2.map(k=>{const p=ihtimal(m,k);return{id:m.id,s:m.s,m,k,p,q:p}})),...say_(l)].filter(o=>o.p>=.55);if(l.length<2){yaz(c,A.filter(o=>o.p<=SINIR(2)).sort((a,b)=>b.q-a.q).slice(0,1));return}
      let b=null;for(const x of A)for(const y of A){if(x.id>=y.id)continue;const p=x.p*y.p,q=x.q*y.q;if(p<=SINIR(2)&&(!b||q>b.q))b={q,l:[x,y]}}yaz(c,b?.l)};
  // GÜNDE 10 TAHMİN (kullanıcı kararı, 26 Aralık 2026): hedef ortalama 7'sinin tutması. NBA, EuroLeague, günün ikilisi (en az 1,50), 2 / 3-5 / 5-10 oranlı listeler; kalanı en yüksek ihtimalli tek maçlar.
  // Bir yıllık denemede 10 tahmin çıkan 194 günde ortalama 6,9'u tuttu; günlerin %63'ünde en az 7. Tek maçlar %88, ikili %65, 2 oran %49, 3-5 oran %31, 5-10 oran %26
  // Önce bilinen ligler; yetmezse bilinen liglerin başka listede geçen maçları; alt lig en son çare (kullanıcı: yalnız bilinen ligler)
  const TK=new Set,tekler=(n,alt,f=m=>BILINEN.has(m.lg),tek=0)=>{const y={...kul};if(tek)for(const i in kul)if(!TK.has(i))delete kul[i];const A=ada(f,hep).filter(o=>o.p>=alt&&o.p<=.93).map(o=>({...o,q:o.p+(taze(o.m)?.k===o.k&&taze(o.m).o==='uygun'?.03:0)})).sort((a,b)=>b.q-a.q);Object.assign(kul,y);for(const o of A){if(O.length>=n)return;if(TK.has(o.id)||!tek&&kul[o.id])continue;if(yaz('tek'+(TK.size?TK.size+1:''),[o]))TK.add(o.id)}};
  tekler(1,.8);
  const TR={ust:'u',a2:'a',a3:'a',kg:'k',0:'w',2:'w',d0:'w',d2:'w'},hz=l=>l.map(o=>({...o,q:o.p*(BUYUK.has(o.m.lg)?1.03:1)*(taze(o.m)?.k===o.k&&taze(o.m).o==='uygun'?1.03:1)*(kul[o.id]?.88:1)})),A=L.filter(m=>fut(m)&&BILINEN.has(m.lg)&&V.PZ?.[m.id]).flatMap(m=>Object.keys(TR).map(k=>({id:m.id,s:'fut',t:TR[k],m,k,p:ihtimal(m,k)}))),W=L.filter(m=>BILINEN.has(m.lg)).flatMap(m=>w2.map(k=>({id:m.id,s:m.s,t:'w',m,k,p:ihtimal(m,k)}))),
    // az maçlı günde öbür sporların kazananları da katılır; yine en az bir gol tahmini aranır, o da yoksa yalnız kazananlar
    KW={o2:['wu','wa','wk','ww'],o3:['uaw','ukw','akw','uww','aww','kww','www'],o5:['uaww','ukww','akww','uwww','awww','kwww','wwww']},oranli=c=>yaz(c,oranSec(ORANLI[c],hz(A))||oranSec({...ORANLI[c],K:KW[c]},hz(W.concat(A.filter(o=>o.t!=='w')))));
  oranli('o2');
  for(const[c,g]of[['nba','nb'],['elk','el']])yaz(c,sec(ada(m=>m.lg===g,()=>w2),2)||sec(ada(m=>m.lg===g,()=>w2),2,0,.68))||lig2(c,g);
  yaz('gun',sec(ada(()=>1,hep),2));tekler(8,.8);oranli('o3');oranli('o5');
  tekler(10,.76);tekler(10,.74,m=>BILINEN.has(m.lg),1);tekler(10,.76,()=>1);tekler(10,.66,()=>1,1);
  const SR=['tek','gun','nba','elk','o2','o3','o5'],si=c=>SR.includes(c)?SR.indexOf(c):10+ +c.slice(3);return O.sort((a,b)=>si(a.c)-si(b.c)).map(({i,...x})=>x)}
const anh=l=>l.map(o=>o.id+o.k).sort().join(),PAY=new Set(existsSync('gonderilen.json')?JSON.parse(readFileSync('gonderilen.json','utf8')).map(x=>anh(x.l||[])):[]);
const gunler=[...new Set(M.map(m=>gun(m.t)))].sort().filter(g=>+new Date(g)<+new Date(bu)+8*GUN);let n=0;
for(const g of gunler){if(E.G[g]?.length&&g<=bu)continue;// kanalda paylaşılmış kupon, gün başlamadan da değişmez
  const pay=(E.G[g]||[]).filter(x=>PAY.has(anh(x.l))),k=[...pay,...kur(M.filter(m=>gun(m.t)===g)).filter(x=>!pay.some(q=>q.c===x.c))];if(k.length){for(const x of k)if(!pay.includes(x)&&x.l.length>1&&x.l.reduce((a,o)=>a*o.p,1)>SINIR(x.l.length)+.002)throw Error('kupon oranı düşük: '+g+' '+x.c);E.G[g]=k;n+=k.length}else delete E.G[g]}
// maçı listeden çıkan ya da 42 günden eski kupon silinir
const ID=new Set(V.M.map(m=>m[0]));for(const g in E.G){if(+new Date(g)<now-42*GUN){delete E.G[g];continue}if(g>bu){E.G[g]=E.G[g].filter(x=>x.l.every(o=>ID.has(o.id)));if(!E.G[g].length)delete E.G[g]}}
kupYaz(E);console.log(`Kupon: ${Object.keys(E.G).length} gün, ${n} kupon yazıldı`);
