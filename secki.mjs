// secki.json: GÜNÜN SEÇKİSİ (kullanıcı isteği, 27 Aralık 2026). kupon.mjs'ten ve Açık Karne'den tamamen ayrı motor; kaydı da ayrıdır.
// Bütün piyasalara bakar, yalnız ihtimali lig ortalamasının belirgin üstünde olanı yazar. Uygun maç yoksa gün boş kalır. node secki.mjs (ist.mjs, takim.mjs ve saha.mjs'ten sonra)
// Geçmiş deneme (Aralık 2025 - Aralık 2026, 12 lig): 680 seçim, beklenen %56,1, tutan %56,0. Piyasaya karşı kâr üstünlüğü ÖLÇÜLMEDİ; sayfada "değer", "kazandırır" gibi söz yazılmaz.
// Denemede yazılandan sapan türler hiç kullanılmaz: beraberlik, ilk yarı beraberlik, 2,5 ve 5,5 kart, 1,5 gol altı
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku,maclar,ihtimal,tuttu} from './hesap.mjs';
import {BILINEN} from './secim.mjs';
import {iyBul} from './iy.mjs';
import {arsivKontrol} from './secim-arsiv.mjs';
const V=oku(),F='secki.json',J=(f,b)=>existsSync(f)?JSON.parse(readFileSync(f,'utf8').trim().replace(/^window[.][A-Za-z0-9_]+=/,'').replace(/;$/,'')):b,E=J(F,{G:{}}),ARS=J('arsiv.json',null),KG=J('kupon.json',{G:{}}).G||{},TEN=existsSync('tenis.js')?JSON.parse(readFileSync('tenis.js','utf8').trim().replace('window.TENIS=','').replace(/;$/,'')):{M:[],T:{},R:{}},ARA=J('ara.json',{}),IST=J('ist.js',{P:{},S:{},T:{}}),TKM=J('takim.json',{}).S||{},NOT=J('zincir-not.json',{}),SH=J('saha.js',{M:{}}).M||{},now=Date.now(),GUN=864e5,gun=t=>new Date(+t).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),bu=gun(now);
// lig ortalaması: bu sonuç 3.465 maçın kaçında çıktı
const ORT={0:.431,2:.316,d0:.684,d2:.569,ust:.562,a2:.438,o3:.326,a3:.674,kg:.561,m0:.226,m2:.143,t0:.463,t2:.374,i0:.611,i1:.389,h0:.354,h2:.264,f0:.284,f2:.189,KU8:.628,KA8:.372,KU9:.516,KA9:.484,KU10:.406,KA10:.594,SU3:.571,SA3:.429,SU4:.402,SA4:.598};
export const FARK=.12,ENCOK=4,ALT=1/2.85,UST=1/1.55,AILE={w:2,g:2,i:1,k:1,c:1},aile=k=>k[0]==='K'?'k':k[0]==='S'?'c':/^[ihf]/.test(k)?'i':/^[oauk]/.test(k)?'g':'w';
const poi=l=>{const x=[Math.exp(-l)];for(let i=1;i<9;i++)x.push(x[i-1]*l/i);return x},carp=(a,b,f)=>a.reduce((s,x,i)=>s+b.reduce((q,y,j)=>q+(f(i,j)?x*y:0),0),0);
export function hepsi(m,P){const o={};for(const k of['0','2','d0','d2','ust','a2','o3','a3','kg','i0','i1'])o[k]=ihtimal(m,k);const[A,B]=m.l.map(poi),[a,b]=m.l.map(v=>poi(v*.45)),[c,d]=m.l.map(v=>poi(v*.55));
  o.m0=carp(A,B,(i,j)=>i-j>1);o.m2=carp(A,B,(i,j)=>j-i>1);o.t0=1-A[0]-A[1];o.t2=1-B[0]-B[1];o.h0=carp(a,b,(i,j)=>i>j);o.h2=carp(a,b,(i,j)=>j>i);
  o.f0=o.f2=0;for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j){const v=a[i]*b[j];if(i>j)o.f0+=v*carp(c,d,(x,y)=>i+x>j+y);else o.f2+=v*carp(c,d,(x,y)=>j+y>i+x)}
  if(P)[8,9,10].forEach((n,i)=>{o['KU'+n]=P[2+i];o['KA'+n]=1-P[2+i]}),[3,4].forEach((n,i)=>{o['SU'+n]=P[8+i];o['SA'+n]=1-P[8+i]});return o}
const ad=(m,k)=>{const h=V.T[m.h][0],a=V.T[m.a][0],t=/2$/.test(k)?a:h;if(/^[KS][UA]/.test(k))return`${k.slice(2)},5 ${k[0]==='K'?'korner':'kart'} ${k[1]==='U'?'üstü':'altı'}`;return{0:h+' kazanır',2:a+' kazanır',d0:h+' yenilmez',d2:a+' yenilmez',ust:'2,5 gol üstü',a2:'2,5 gol altı',o3:'3,5 gol üstü',a3:'3,5 gol altı',kg:'İki takım da gol atar',i0:'İlk yarı 1,5 gol altı',i1:'İlk yarı 1,5 gol üstü'}[k]||(k[0]==='m'?t+' en az 2 farkla kazanır':k[0]==='t'?t+' en az 2 gol atar':k[0]==='h'?'İlk yarıyı '+t+' önde bitirir':'İlk yarı da maç da '+t)};
// sonuç: R skor, iy ilk yarı skoru, S [korner ev,dep, sarı ev,dep, kırmızı ev,dep]
export const sonuc=(k,R,iy,S)=>{if(k[0]==='K'||k[0]==='S'){if(!S)return null;const v=k[0]==='K'?S[0]+S[1]:S[2]+S[3]+S[4]+S[5];return(v>+k.slice(2))===(k[1]==='U')}if(/^[ihf]/.test(k)){if(!iy)return null;const s=iy[0]+iy[1],e=iy[0]>iy[1],d=iy[1]>iy[0];return k==='i0'?s<2:k==='i1'?s>1:k==='h0'?e:k==='h2'?d:k==='f0'?e&&R[0]>R[1]:d&&R[1]>R[0]}return k==='m0'?R[0]-R[1]>1:k==='m2'?R[1]-R[0]>1:k==='t0'?R[0]>1:k==='t2'?R[1]>1:tuttu(R,k)};
const fiyat=(m,k)=>{const o=V.ORAN?.[m.id];if(!o||!Number.isFinite(o.updatedAt)||now-o.updatedAt>3*36e5||now-o.updatedAt< -5000)return null;
  if(/^[02]$/.test(k)){const v=o.moneyline?.[+k];return Number.isFinite(v)?v:null}
  let aile='',line=0,side='',team='';
  if(k==='ust'||k==='a2'){aile='goal';line=2.5;side=k==='ust'?'over':'under'}
  else if(k==='o3'||k==='a3'){aile='goal';line=3.5;side=k==='o3'?'over':'under'}
  else if(/^[KS][UA]\d+$/.test(k)){aile=k[0]==='K'?'corner':'card';line=+k.slice(2)+.5;side=k[1]==='U'?'over':'under'}
  else if(k==='d0'||k==='d2'){aile='double';side=k==='d0'?'home/draw':'draw/away'}
  else if(k==='kg'){aile='btts';side='yes'}
  else if(k==='i0'||k==='i1'){aile='halfGoal';line=1.5;side=k==='i1'?'over':'under'}
  else if(k==='t0'||k==='t2'){aile='teamGoal';line=1.5;side='over';team=k==='t0'?'home':'away'}
  else if(k==='h0'||k==='h2'){aile='halfResult';side=k==='h0'?'home':'away'}
  else if(k==='f0'||k==='f2'){aile='halfFull';side=k==='f0'?'home/home':'away/away'}
  else if(k==='m0'||k==='m2'){aile='margin';side=k==='m0'?'home':'away'}
  else return null;
  if(aile==='goal'&&o.total&&Math.abs(+o.total.line-line)<.01&&Number.isFinite(o.total[side]))return o.total[side];
  const all=(o.markets||[]).flatMap(book=>Object.entries(book.bets||{}).map(([name,values])=>({name,values})));
  const rx=aile==='corner'?/corner/i:aile==='card'?/card|booking/i:aile==='goal'?/goal.*over|over.*goal|total.*goal|over.?under/i:aile==='halfGoal'?/half.*goal|goal.*half|1st half.*total|first half.*total/i:aile==='teamGoal'?/team.*goal|goal.*team/i:aile==='halfResult'?/half.?time.*result|1st half result|first half result/i:aile==='halfFull'?/half.?time.*full.?time|half.?full|ht.?ft/i:aile==='margin'?/winning margin|win by/i:aile==='btts'?/both teams to score|btts/i:/double.?chance/i;
  let best=0;
  for(const market of all){if(!rx.test(market.name))continue;for(const v of market.values||[]){const value=String(v.value||'').toLowerCase().replace(/\s+/g,' ').trim(),n=Number(v.oran);if(!Number.isFinite(n)||n<=1)continue;
      let ok=false;
      if(aile==='double')ok=value===side||side==='home/draw'&&(value==='1x'||value==='home or draw'||value==='home/draw')||side==='draw/away'&&(value==='x2'||value==='draw or away'||value==='draw/away');
      else if(aile==='btts')ok=value==='yes'||value==='both teams to score';
      else if(aile==='margin')ok=value.includes(side)&&(/2\+|2 or more|by 2|2 goals/i.test(value));
      else if(aile==='halfResult')ok=value===side||side==='home'&&value==='1'||side==='away'&&value==='2';
      else if(aile==='halfFull')ok=value===side||value===side.replace('/',' / ');
      else if(aile==='teamGoal'){const named=team==='home'?/home|team 1|1st team/i.test(market.name):/away|team 2|2nd team/i.test(market.name);ok=named&&value===side+' '+line.toFixed(1)||value===team+' '+side+' '+line.toFixed(1)||value===team+' team '+side+' '+line.toFixed(1)}
      else ok=value===side+' '+line.toFixed(1);
      if(ok)best=Math.max(best,n);
    }}
  return best>1?best:null;
};
const arsivReddet=(m,k,oran)=>{const q=V.ORAN?.[m.id],at=+q?.updatedAt;if(m.s!=='fut'||!Number.isFinite(+oran)||!q||!Number.isFinite(at)||now-at>3*36e5||now-at< -5000)return false;return arsivKontrol(q.moneyline,k,+oran,ARS)?.reject===true};
const z10=t=>{const z=TKM[t]?.z||[],l=[];for(let i=0;i+2<z.length&&l.length<10;i+=3)l.push([z[i+1],z[i+2]]);return l},yz=v=>'%'+Math.round(v*100),vr=v=>v.toFixed(1).replace('.',',');
function neden(m,k,p,P){const h=V.T[m.h][0],a=V.T[m.a][0],ust=`Bu sonuç ortalama bir maçta ${yz(ORT[k])} çıkar, burada ${yz(p)} bekliyoruz.`;
  if(k[0]==='K')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[0]+P[1])} korner bekleniyor. ${ust}`;if(k[0]==='S')return`İki takımın ortalamalarına göre maçta yaklaşık ${vr(P[5]+P[6])} kart bekleniyor. ${ust}`;
  if(/^[ih]/.test(k)&&k[0]==='i')return`İlk yarıda yaklaşık ${vr((m.l[0]+m.l[1])*.45)} gol bekleniyor. ${ust}`;
  const A=z10(m.h),B=z10(m.a);if(aile(k)==='g'){const L=[...A,...B],f=x=>sonuc(k,x);return(L.length>=12?`İki takımın son ${L.length} maçının ${L.filter(f).length} tanesinde böyle oldu. `:'')+ust}
  const d=/2$/.test(k),L=d?B:A,t=d?a:h,q=x=>k[0]==='t'?x[0]>1:k[0]==='d'?x[0]>=x[1]:k[0]==='m'?x[0]-x[1]>1:x[0]>x[1],n=L.filter(q).length;return(L.length>=6?`${t} son ${L.length} maçının ${n} tanesinde ${k[0]==='t'?'en az 2 gol attı':k[0]==='d'?'yenilmedi':k[0]==='m'?'en az 2 farkla kazandı':'kazandı'}. `:'')+ust}
// Diğer sporlar: model olasılığı, son maç arşivi ve varsa ikili rekabet birlikte kontrol edilir.
function arsivDestegi(m,k){
  const ev=k==='0',secilen=ev?m.h:m.a,diger=ev?m.a:m.h;
  const oranla=(t,lg,venue)=>{
    let L=(TKM[t]?.r||[]).filter(x=>x[1]===lg);
    const split=L.filter(x=>x[3]===venue);if(split.length>=3)L=split;
    L=L.slice(0,10);if(L.length<5)return null;
    const w=L.filter(x=>x[4]>x[5]).length;return{n:L.length,w,rate:w/L.length};
  };
  if(m.s==='ten'){
    const oranlaTen=t=>{const L=TEN.T[t]?.[8]||[];if(L.length<3)return null;const w=L.filter(x=>x[0]===1).length;return{n:L.length,w,rate:w/L.length}};
    const a=oranlaTen(secilen),b=oranlaTen(diger);
    if(!a||!b||a.rate<.60||b.rate>.50)return null;
    return `Güç puanına göre; oyuncunun son ${a.n} maçında ${a.w} galibiyet, rakibinin son ${b.n} maçında ${b.w} galibiyet.`;
  }
  const a=oranla(secilen,m.lg,ev?1:0),b=oranla(diger,m.lg,ev?0:1);
  if(!a||!b||a.rate<.60||b.rate>.50)return null;
  const H=ARA[m.id]||[];
  if(H.length>=3){
    const w=H.filter(x=>{const h=x[1]?x[2]:x[3],d=x[1]?x[3]:x[2];return ev?h>d:d>h}).length;
    if(w/H.length<.50)return null;
  }
  return `Arşiv formu: seçilen taraf son ${a.n} maçının ${a.w} tanesini kazandı; rakibi son ${b.n} maçının ${b.w} tanesini kazandı.`;
}
function kur(L){const X=[];for(const m of L){const P=IST.P?.[m.id];for(const[k,p]of Object.entries(hepsi(m,P)))if(ORT[k]&&Number.isFinite(p)){const oran=fiyat(m,k),deger=oran==null?null:p*oran-1;if(oran!=null&&oran>=1.30&&deger>=.025&&!arsivReddet(m,k,oran))X.push({m,k,p,oran,deger,f:p-ORT[k],P})}}X.sort((a,b)=>b.deger-a.deger||b.f-a.f);
  const u=new Set,t={},O=[],koy=(x,r)=>{u.add(x.m.id);O.push({id:x.m.id,lg:x.m.lg,t:x.m.t,h:V.T[x.m.h][0],a:V.T[x.m.a][0],k:x.k,ad:ad(x.m,x.k),p:+x.p.toFixed(3),oran:x.oran,deger:+(x.deger*100).toFixed(2),n:neden(x.m,x.k,x.p,x.P),...(r?{r:1}:{})})};
  for(const x of X){if(O.length>=ENCOK)break;const q=aile(x.k);if(x.f<FARK||x.p<ALT||x.p>UST||u.has(x.m.id)||(t[q]||0)>=AILE[q])continue;t[q]=(t[q]||0)+1;koy(x)}
  // 3,00 üstü: günde en çok bir tane, uyarıyla. Denemede 145 seçimin %32'si tuttu
  const r=X.find(x=>x.p<1/3&&x.p>=.2&&x.f>=.06&&!u.has(x.m.id));if(r&&O.length)koy(r,1);return O.sort((a,b)=>(a.r||0)-(b.r||0)||a.t-b.t)}
if(process.argv[1]?.endsWith('secki.mjs')){
  const ALL=[...maclar(V),...(TEN.M||[]).map(m=>({id:m[0],lg:m[1],h:m[2],a:m[3],t:+new Date(m[4]),p:m[5],l:0,s:'ten',z:0}))],M=ALL.filter(m=>m.s==='fut'&&BILINEN.has(m.lg)&&V.PZ?.[m.id]&&!V.R[m.id]&&m.t>now+30*6e4&&!(NOT[m.id]?.o==='riskli'&&now-NOT[m.id].at<48*36e5));let yeni=0,son=0;
  // günü başlayan seçki bir daha değişmez, silinmez
  for(let i=0;i<4;i++){const g=gun(now+i*GUN);
    // Geçmiş günler değişmez. Bugün yalnızca gerçekten doluysa kilitlenir;
    // boş kayıt, veri/odds sonradan geldiğinde yeniden denenebilmelidir.
    if(g<bu&&E.G[g]||g===bu&&(E.G[g]?.length||0)>=6)continue;
    const dur=g===bu?(E.G[g]||[]).filter(x=>x.s!=null||x.t<=now+30*6e4):[],DR=new Set(dur.map(x=>x.id)),/* başlamış seçim listeden düşmez */gunM=M.filter(m=>gun(m.t)===g&&!DR.has(m.id)),o=[...dur,...kur(gunM)].slice(0,Math.max(6,dur.length));
    // Gerçek oranlarda yeterli değer bulunmazsa gün boş kalmasın: yalnızca modelin
    // açıkça öne çıkardığı 1X2 seçimleri ekle. Gerçek oran/değer uydurulmaz.
    if(o.length<3){
      const var_=new Set(o.map(x=>x.id));
      const model=gunM.flatMap(m=>['0','2'].map(k=>({m,k,p:ihtimal(m,k),f:ihtimal(m,k)-ORT[k]})))
        .filter(x=>!var_.has(x.m.id)&&Number.isFinite(x.p)&&x.p>=.60&&x.p<=.92&&x.f>=.10&&!arsivReddet(x.m,x.k,fiyat(x.m,x.k)))
        .sort((a,b)=>b.p-a.p||b.f-a.f)
        .slice(0,3-o.length)
        .map(x=>({id:x.m.id,lg:x.m.lg,t:x.m.t,h:V.T[x.m.h][0],a:V.T[x.m.a][0],k:x.k,ad:ad(x.m,x.k),p:+x.p.toFixed(3),n:neden(x.m,x.k,x.p,IST.P?.[x.m.id]),model:1}));
      for(const x of model)if(!var_.has(x.id)){o.push(x);var_.add(x.id)}
    }
    // Günün xRay seçkisi boş kalmasın: diğer sporlar da kupon motorunun gerçek model seçimlerinden alınır.
    // Her ayak tek maç olasılığıyla gösterilir; kombinasyon olasılığı tek maç yüzdesi gibi sunulmaz.
    const varO=new Set(o.map(x=>x.id)),ek=[];
    for(const grup of (KG[g]||[]))for(const ayak of (grup.l||[])){
      const m=ALL.find(x=>x.id===ayak.id),p=Number(ayak.p),k=String(ayak.k||'');
      if(!m||varO.has(m.id)||V.R[m.id]||!(p>0&&p<1)||m.t<=now+30*6e4||m.s==='fut'&&arsivReddet(m,k,Number.isFinite(+ayak.oran)?+ayak.oran:fiyat(m,k)))continue;
      const h=V.T[m.h]?.[0]||m.h,a=V.T[m.a]?.[0]||m.a,spor=m.s==='fut'?'gol':m.s==='bas'||m.s==='ame'||m.s==='hok'?'sayı':'maç';
      let ad=k==='0'?h+' kazanır':k==='2'?a+' kazanır':k==='d0'?h+' yenilmez':k==='d2'?a+' yenilmez':k==='kg'?'Karşılıklı gol var':k==='ust'?'2,5 gol üstü':/^o\d$/.test(k)?(+k[1]+.5).toLocaleString('tr-TR')+' '+spor+' üstü':/^a\d$/.test(k)?(+k[1]+.5).toLocaleString('tr-TR')+' '+spor+' altı':/^[UA]\d/.test(k)?k.slice(1).replace('.',',')+' '+spor+' '+(k[0]==='U'?'üstü':'altı'):/^[HA][+-]\d/.test(k)?(k[0]==='H'?h:a)+' '+k.slice(1).replace('.',',')+' handikap':h+' - '+a+' maç tahmini';
      ek.push({id:m.id,lg:m.lg,t:m.t,h,a,k,ad,p:+p.toFixed(3),n:'Maç öncesi verilere göre seçildi.',...Number.isFinite(+ayak.oran)?{oran:+ayak.oran}:{model:1}});
    }
    ek.sort((a,b)=>(a.lg==='fut'?1:0)-(b.lg==='fut'?1:0)||b.p-a.p);
    for(const x of ek){if(o.length>=6)break;if(!varO.has(x.id)){o.push(x);varO.add(x.id)}}
    // NFL, NHL, basketbol, voleybol ve ATP/WTA: oran olmasa da yalnız arşivin desteklediği model seçimleri.
    const aday=ALL.filter(m=>m.s!=='fut'&&(m.s==='ten'?['ta','tw'].includes(m.lg):BILINEN.has(m.lg))&&gun(m.t)===g&&m.t>now+30*6e4&&!V.R[m.id]&&!(m.s==='ten'&&TEN.R?.[m.id]))
      .flatMap(m=>['0','2'].map(k=>{const p=ihtimal(m,k),n=arsivDestegi(m,k);return n&&Number.isFinite(p)&&p>=.75&&p<=.92?{m,k,p,n,oran:fiyat(m,k)}:null}).filter(Boolean))
      .sort((a,b)=>b.p-a.p);
    for(const x of aday){
      if(o.length>=6)break;if(varO.has(x.m.id))continue;
      const m=x.m,h=m.s==='ten'?(TEN.T[m.h]?.[0]||m.h):(V.T[m.h]?.[0]||m.h),a=m.s==='ten'?(TEN.T[m.a]?.[0]||m.a):(V.T[m.a]?.[0]||m.a),ad=x.k==='0'?h+' kazanır':a+' kazanır';
      o.push({id:m.id,lg:m.lg,t:m.t,h,a,k:x.k,ad,p:+x.p.toFixed(3),n:x.n,...Number.isFinite(x.oran)?{oran:x.oran}:{model:1}});
      varO.add(m.id);
    }
    if(o.length){E.G[g]=o;yeni+=o.length}else if(g>bu)delete E.G[g];else E.G[g]=[]
  }
  for(const g in E.G)for(const o of E.G[g]){if(o.s!=null||o.t>now-100*6e4)continue;if(o.lg==='ta'||o.lg==='tw'){const R=TEN.R?.[o.id];if(!R){if(now-o.t>6*GUN)o.s=-1;continue}o.s=(o.k==='0'?R[0]>R[1]:R[1]>R[0])?1:0;o.R=R.slice(0,2);son++;continue}const R=V.R[o.id],m=V.M.find(m=>m[0]===o.id);if(!R){if(now-o.t>6*GUN)o.s=-1;continue}let iy=null;if(/^[ihf]/.test(o.k)&&m)iy=await iyBul(V,m,SH[o.id]?.e);const s=sonuc(o.k,R,iy,IST.S?.[o.id]);if(s==null){if(now-o.t>6*GUN)o.s=-1;continue}o.s=s?1:0;o.R=R.slice(0,2);son++}
  writeFileSync(F,'{"G":{\n'+Object.keys(E.G).sort().map(g=>JSON.stringify(g)+':'+JSON.stringify(E.G[g])).join(',\n')+'\n}}\n');console.log(`seçki: ${yeni} yeni, ${son} sonuç`)}
