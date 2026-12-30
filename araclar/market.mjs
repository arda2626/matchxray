// SEÇENEK KATALOĞU (kullanıcı isteği, 30 Aralık 2026), yalnız deneysel AI alanı. Bir maçın bütün seçenekleri TEK modelden okunur, birbiriyle çelişmez.
// Her seçenek bir koşuldur: ihtimali koşulu sağlayan durumların toplamı, sonucu aynı koşulun gerçek sonuca uygulanmasıdır (iki ayrı tanım yok).
// Futbol modeli: {l:[ev,dep] beklenen gol, iy: ilk yarı payı, kor:[ev,dep], kart:[ev,dep]}. Basketbol: {mu, top, sig, ssig}
import{dist,Fi}from'../hesap.mjs';
export const IYP=.45,KORIY=.46;
const v=x=>String(x).replace('.',','),aralik=(a,b)=>Array.from({length:Math.round(b-a)+1},(_,i)=>a+i);
// durum: [iy ev, iy dep, 2. yarı ev, 2. yarı dep]
const S={ev:s=>s[0]+s[2],dep:s=>s[1]+s[3],iy:s=>s[0]+s[1],y2:s=>s[2]+s[3]},yn=(a,b)=>a>b?'0':a===b?'1':'2';
const AU=(k,on,f)=>{const m=k.match(new RegExp('^'+on+'([UA])(\\d+\\.5)$'));return m&&(s=>m[1]==='U'?f(s)>+m[2]:f(s)<+m[2])};
const GOL=k=>{let m;const top=s=>S.ev(s)+S.dep(s);if(k==='ust')return s=>top(s)>2.5;if(k==='a2')return s=>top(s)<2.5;if(k==='a3')return s=>top(s)<3.5;
  if(/^[012]$/.test(k))return s=>yn(S.ev(s),S.dep(s))===k;if(k==='d0')return s=>S.ev(s)>=S.dep(s);if(k==='d2')return s=>S.dep(s)>=S.ev(s);if(k==='d1')return s=>S.ev(s)!==S.dep(s);
  if(k==='kg')return s=>S.ev(s)>0&&S.dep(s)>0;if(k==='kgy')return s=>!(S.ev(s)>0&&S.dep(s)>0);
  if(m=k.match(/^([HA])([+-]\d+\.5)$/))return s=>(m[1]==='H'?S.ev(s)-S.dep(s):S.dep(s)-S.ev(s))+ +m[2]>0;
  if(k==='tek'||k==='cift')return s=>top(s)%2===(k==='tek'?1:0);if(m=k.match(/^gr(\d)-(\d)$/))return s=>top(s)>=+m[1]&&top(s)<=+m[2];
  if(k==='gye')return s=>!S.dep(s);if(k==='gyd')return s=>!S.ev(s);if(k==='gy0')return s=>S.ev(s)>0&&!S.dep(s);if(k==='gy2')return s=>S.dep(s)>0&&!S.ev(s);
  if(m=k.match(/^s(\d)-(\d)$/))return s=>S.ev(s)===+m[1]&&S.dep(s)===+m[2];
  if(m=k.match(/^c([02])(kg|[UA]\d\.5)$/)){const f=m[2]==='kg'?GOL('kg'):GOL('g'+m[2]),g=GOL(m[1]);return s=>g(s)&&f(s)}
  if(m=k.match(/^kg(y?)([UA])(\d\.5)$/)){const f=GOL('kg'+m[1]),g=GOL('g'+m[2]+m[3]);return s=>f(s)&&g(s)}
  return AU(k,'g',top)||AU(k,'e',S.ev)||AU(k,'d',S.dep)||null};
const YARI=k=>{let m;if(m=k.match(/^iy([012])$/))return s=>yn(s[0],s[1])===m[1];if(k==='iyd0')return s=>s[0]>=s[1];if(k==='iyd2')return s=>s[1]>=s[0];if(k==='iyd1')return s=>s[0]!==s[1];
  if(k==='iykg')return s=>s[0]>0&&s[1]>0;if(k==='iykgy')return s=>!(s[0]>0&&s[1]>0);if(m=k.match(/^y2([012])$/))return s=>yn(s[2],s[3])===m[1];if(k==='y2kg')return s=>s[2]>0&&s[3]>0;
  if(m=k.match(/^im([012])\/([012])$/))return s=>yn(s[0],s[1])===m[1]&&yn(S.ev(s),S.dep(s))===m[2];
  if(m=k.match(/^hyU(\d\.5)$/))return s=>S.iy(s)>+m[1]&&S.y2(s)>+m[1];if(m=k.match(/^hyA(\d\.5)$/))return s=>S.iy(s)<+m[1]&&S.y2(s)<+m[1];if(k==='hykg')return s=>s.every(x=>x>0);
  if(k==='hye')return s=>s[0]>0&&s[2]>0;if(k==='hyd')return s=>s[1]>0&&s[3]>0;if(k==='kye')return s=>s[0]>s[1]&&s[2]>s[3];if(k==='kyd')return s=>s[1]>s[0]&&s[3]>s[2];if(k==='bye')return s=>s[0]>s[1]||s[2]>s[3];if(k==='byd')return s=>s[1]>s[0]||s[3]>s[2];
  if(k==='yc1')return s=>S.iy(s)>S.y2(s);if(k==='yc2')return s=>S.y2(s)>S.iy(s);if(k==='yce')return s=>S.iy(s)===S.y2(s);
  return AU(k,'iy',S.iy)||AU(k,'iye',s=>s[0])||AU(k,'iyd',s=>s[1])||AU(k,'y2',S.y2)||null};
// ikili sayım (korner, kart): durum [ev, dep]
const IKI=(k,h)=>{const t=s=>s[0]+s[1],m=k.match(new RegExp('^'+h+'([012])$'));return m?s=>yn(s[0],s[1])===m[1]:AU(k,h,t)||AU(k,h+'e',s=>s[0])||AU(k,h+'d',s=>s[1])||null};
export const alan=k=>GOL(k)?'gol':YARI(k)?'yari':/^ko/.test(k)&&IKI(k,'ko')?'kor':/^ka/.test(k)&&IKI(k,'ka')?'kart':/^ik[UA]/.test(k)&&AU(k,'ik',s=>s)?'ikor':null;

// ---- basketbol: fark ve toplam normal dağılım; ilk yarı fark ve toplamın yarısı, sapması karekökle küçülür ----
const BAS=(k,b)=>{const{mu,top,sig=13.5,ssig=18}=b,ts=Math.hypot(sig,ssig)/2,R=Math.SQRT1_2;let m;if(k==='0')return Fi(mu/sig);if(k==='2')return 1-Fi(mu/sig);
  if(m=k.match(/^([HA])([+-]\d+\.5)$/))return Fi(((m[1]==='H'?mu:-mu)+ +m[2])/sig);if(m=k.match(/^iy([HA])([+-]\d+\.5)$/))return Fi(((m[1]==='H'?mu/2:-mu/2)+ +m[2])/(sig*R));if(k==='iy0')return Fi(mu/2/(sig*R));if(k==='iy2')return 1-Fi(mu/2/(sig*R));
  if(m=k.match(/^fk([02])_(\d+)-(\d+)$/)){const w=m[1]==='0'?mu:-mu;return Fi((+m[3]+.5-w)/sig)-Fi((+m[2]-.5-w)/sig)}
  if(top==null)return null;const u=(o,c,s,y)=>{const p=Fi((o-c)/s);return y==='U'?p:1-p};if(m=k.match(/^([UA])(\d+\.5)$/))return u(top,+m[2],ssig,m[1]);if(m=k.match(/^iy([UA])(\d+\.5)$/))return u(top/2,+m[2],ssig*R,m[1]);
  if(m=k.match(/^e([UA])(\d+\.5)$/))return u((top+mu)/2,+m[2],ts,m[1]);if(m=k.match(/^d([UA])(\d+\.5)$/))return u((top-mu)/2,+m[2],ts,m[1]);return null};
const basS=(k,r)=>{const[h,a]=r.ms,i=r.iy;let m;if(k==='0')return h>a;if(k==='2')return a>h;if(m=k.match(/^([HA])([+-]\d+\.5)$/))return(m[1]==='H'?h-a:a-h)+ +m[2]>0;if(m=k.match(/^fk([02])_(\d+)-(\d+)$/)){const f=m[1]==='0'?h-a:a-h;return f>=+m[2]&&f<=+m[3]}
  if(m=k.match(/^([UA])(\d+\.5)$/))return m[1]==='U'?h+a>+m[2]:h+a<+m[2];if(m=k.match(/^([ed])([UA])(\d+\.5)$/)){const x=m[1]==='e'?h:a;return m[2]==='U'?x>+m[3]:x<+m[3]}
  if(!/^iy/.test(k)||!i)return null;if(k==='iy0')return i[0]>i[1];if(k==='iy2')return i[1]>i[0];if(m=k.match(/^iy([HA])([+-]\d+\.5)$/))return(m[1]==='H'?i[0]-i[1]:i[1]-i[0])+ +m[2]>0;if(m=k.match(/^iy([UA])(\d+\.5)$/))return m[1]==='U'?i[0]+i[1]>+m[2]:i[0]+i[1]<+m[2];return null};
export const basMi=k=>/^([02]|[HA][+-]\d+\.5|[UA]\d{2,3}\.5|[ed][UA]\d{2,3}\.5|iy[02]|iy[HA][+-]\d+\.5|iy[UA]\d{2,3}\.5|fk[02]_\d+-\d+)$/.test(k);

// ---- futbol dağılımları ----
// durum ağırlıkları kaynağın verdiği maç sonucu, 2,5 üst ve KG yüzdelerine oturtulur; böylece 'KG Var ve üst' hiçbir zaman 'KG Var'dan yüksek çıkmaz. hed = {p:[ev,ber,dep], ust, kg}
function uydur(c,{p,ust,kg}){const G=c.map(([s])=>{const h=s[0]+s[2],a=s[1]+s[3];return[h>a?0:h===a?1:2,h+a>2.5?0:1,h>0&&a>0?0:1]}),H=[p,[ust,1-ust],[kg,1-kg]];for(let t=0;t<40;t++)for(let j=0;j<3;j++){const T=[0,0,0];c.forEach((x,i)=>T[G[i][j]]+=x[1]);const f=T.map((v,i)=>v>0?(H[j][i]??0)/v:1);c.forEach((x,i)=>x[1]*=f[G[i][j]])}}
const poi=(l,n=9)=>{const o=[Math.exp(-l)];for(let i=1;i<n;i++)o.push(o[i-1]*l/i);return o},HAF=new WeakMap,durumlar=m=>{let c=HAF.get(m);if(c)return c;const p=m.iy||IYP,[a,b]=m.l,A=poi(a*p,7),B=poi(b*p,7),C=poi(a*(1-p),8),D=poi(b*(1-p),8);c=[];A.forEach((x,i)=>B.forEach((y,j)=>C.forEach((z,k)=>D.forEach((w,n)=>{const q=x*y*z*w;if(q>1e-7)c.push([[i,j,k,n],q])}))));if(m.hed)uydur(c,m.hed);const t=c.reduce((s,x)=>s+x[1],0);for(const x of c)x[1]/=t;HAF.set(m,c);return c};
// sayım dağılımı: varyans = d x ortalama (ist.mjs ile aynı: korner 1,22, kart 1,13)
const say=(o,d,n)=>{const r=o/(d-1),q=1-1/d,x=[Math.pow(d,-r)];for(let i=1;i<n;i++)x.push(x[i-1]*(i-1+r)/i*q);return x},IH=new WeakMap,ikili=(m,ad,d,n,pay=1)=>{const h=IH.get(m)||{};IH.set(m,h);return h[ad+pay]??=(()=>{const[a,b]=m[ad].map(x=>say(x*pay,d,n)),o=[];a.forEach((x,i)=>b.forEach((y,j)=>o.push([[i,j],x*y])));const t=o.reduce((s,x)=>s+x[1],0);for(const x of o)x[1]/=t;return o})()};
const top=(L,f)=>L.reduce((s,x)=>f(x[0])?s+x[1]:s,0);
// ihtimal: modelde o seçeneğin verisi yoksa null
export function olas(m,k){if(m.mu!=null)return BAS(k,m);const a=alan(k);if(a==='gol'||a==='yari')return top(durumlar(m),GOL(k)||YARI(k));if(a==='kor')return m.kor?top(ikili(m,'kor',1.22,22),IKI(k,'ko')):null;if(a==='kart')return m.kart?top(ikili(m,'kart',1.13,14),IKI(k,'ka')):null;if(a==='ikor')return m.kor?top(ikili(m,'kor',1.22,16,KORIY),s=>AU(k,'ik',x=>x[0]+x[1])(s)):null;return null}
// gerçek sonuç: r = {ms:[ev,dep], iy?:[ev,dep], kor?:[ev,dep], kart?:[ev,dep]}. 1 tuttu, 0 tutmadı, null: o veri yok
export function sonuc(k,r,bas=0){if(!r?.ms)return null;let y;if(bas)y=basS(k,r);else{const a=alan(k),[h,x]=r.ms;y=a==='gol'?GOL(k)([0,0,h,x]):a==='yari'?r.iy?YARI(k)([r.iy[0],r.iy[1],h-r.iy[0],x-r.iy[1]]):null:a==='kor'?r.kor?IKI(k,'ko')(r.kor):null:a==='kart'?r.kart?IKI(k,'ka')(r.kart):null:null}return y==null?null:y?1:0}
// iki seçenek birlikte olabilir mi (çelişki denetimi)
export const birlikte=(m,a,b)=>{if(m.mu!=null){const y=k=>({0:1,2:-1})[k]??(/^H/.test(k)?1:/^A[+-]/.test(k)?-1:0),x=y(a)*y(b);return!(x<0)}const A=alan(a),B=alan(b),g=x=>x==='gol'||x==='yari';if(g(A)&&g(B)){const f=GOL(a)||YARI(a),h=GOL(b)||YARI(b);return top(durumlar(m),s=>f(s)&&h(s))>.05}if(A===B&&A==='kor')return top(ikili(m,'kor',1.22,22),s=>IKI(a,'ko')(s)&&IKI(b,'ko')(s))>.05;if(A===B&&A==='kart')return top(ikili(m,'kart',1.13,14),s=>IKI(a,'ka')(s)&&IKI(b,'ka')(s))>.05;return true};
// üçlü ve üst yüzdesinden beklenen goller
export function golBul({ev,beraberlik,deplasman,ust}){const h=[ev/100,beraberlik/100,deplasman/100,ust/100],er=(a,b)=>{const d=dist(a,b);return(d.p[0]-h[0])**2+.4*(d.p[1]-h[1])**2+(d.p[2]-h[2])**2+1.5*(d.over-h[3])**2};let b=[1.4,1.1],e=er(...b),s=.4;while(s>.004){let iyi=0;for(const[x,y]of[[s,0],[-s,0],[0,s],[0,-s],[s,s],[-s,-s],[s,-s],[-s,s]]){const c=[Math.min(5,Math.max(.1,b[0]+x)),Math.min(5,Math.max(.1,b[1]+y))],q=er(...c);if(q<e-1e-9){e=q;b=c;iyi=1}}if(!iyi)s/=2}return b.map(x=>+x.toFixed(3))}

// ---- katalog: ekranda ve seçimde gezilen liste ----
const ua=(on,L)=>L.flatMap(x=>[on+'U'+x+'.5',on+'A'+x+'.5']);
export const KATALOG=[
 ['Maç sonucu',['0','1','2','d0','d2','d1']],['Toplam gol',['gU0.5','gA0.5','gU1.5','gA1.5','ust','a2','gU3.5','a3',...ua('g',[4,5]),'tek','cift','gr0-1','gr2-3','gr4-6']],['Karşılıklı gol (KG)',['kg','kgU2.5','kgU3.5','kgA2.5','kgA3.5','kgy','kgyU2.5','kgyA2.5']],
 ['Takım golü',[...ua('e',[0,1,2,3]),...ua('d',[0,1,2,3]),'gye','gyd']],['Handikap',['H-1.5','A+1.5','A-1.5','H+1.5','H-2.5','A+2.5','A-2.5','H+2.5']],['Sonuç ve gol',['c0U1.5','c0U2.5','c0A3.5','c0kg','c2U1.5','c2U2.5','c2A3.5','c2kg','gy0','gy2']],
 ['İlk yarı',['iy0','iy1','iy2','iyd0','iyd2','iyd1',...ua('iy',[0,1,2]),'iykg','iykgy','iyeU0.5','iyeA0.5','iydU0.5','iydA0.5']],['İkinci yarı',['y20','y21','y22',...ua('y2',[0,1,2]),'y2kg']],
 ['İki yarı',['hyU0.5','hyU1.5','hyA1.5','hykg','hye','hyd','bye','byd','kye','kyd','yc1','yc2','yce']],['Korner',['ko0','ko1','ko2',...ua('ko',[7,8,9,10,11]),...ua('koe',[3,4,5,6]),...ua('kod',[2,3,4,5])]],['İlk yarı korner',ua('ik',[3,4,5])],
 ['Kart',['ka0','ka1','ka2',...ua('ka',[1,2,3,4,5,6]),...ua('kae',[0,1,2]),...ua('kad',[0,1,2])]],['İY/MS',['0','1','2'].flatMap(a=>['0','1','2'].map(b=>`im${a}/${b}`))],['Skor',aralik(0,4).flatMap(a=>aralik(0,4).map(b=>`s${a}-${b}`))]];
const AILE=new Map(KATALOG.flatMap(([a,l])=>l.map(k=>[k,a])));
const basKat=b=>{const y=x=>Math.floor(x)+.5,adim=(o,L)=>L.map(d=>y(o)+d),hk=(o,L)=>L.map(d=>y(Math.abs(o)<1?0:o)+d).filter(x=>x!==0),im=x=>(x>0?'+':'')+x,D=[-9,-6,-3,0,3,6,9],f=b.mu,T=b.top,o=[['Maç sonucu',['0','2']],['Handikap',hk(f,D).flatMap(x=>['H'+im(-x),'A'+im(x)])],['Fark',['fk0_1-10','fk0_11-60','fk2_1-10','fk2_11-60']],['İlk yarı',['iy0','iy2',...hk(f/2,[-4,0,4]).flatMap(x=>['iyH'+im(-x),'iyA'+im(x)])]]];if(T!=null){o.push(['Toplam sayı',adim(T,D).flatMap(x=>['U'+x,'A'+x])],['Takım sayısı',[...adim((T+f)/2,[-6,-3,0,3,6]).flatMap(x=>['eU'+x,'eA'+x]),...adim((T-f)/2,[-6,-3,0,3,6]).flatMap(x=>['dU'+x,'dA'+x])]]);o[3][1].push(...adim(T/2,[-5,0,5]).flatMap(x=>['iyU'+x,'iyA'+x]))}return o};
export const aile=(k,bas=0)=>bas?/^iy/.test(k)?'İlk yarı':/^[02]$/.test(k)?'Maç sonucu':/^[HA][+-]/.test(k)?'Handikap':/^fk/.test(k)?'Fark':/^[ed]/.test(k)?'Takım sayısı':'Toplam sayı':AILE.get(k)||({gol:/^g?[UA]/.test(k)?'Toplam gol':/^[HA]/.test(k)?'Handikap':/^[ed]/.test(k)?'Takım golü':'Toplam gol',yari:'İlk yarı',kor:'Korner',kart:'Kart',ikor:'İlk yarı korner'})[alan(k)]||'Diğer';
// bütün seçenekler: [[aile,[[k,p],...]],...]; verisi olmayan aile listeye girmez
export const hepsi=m=>(m.mu!=null?basKat(m):KATALOG).map(([a,l])=>[a,l.map(k=>[k,olas(m,k)]).filter(x=>x[1]!=null&&x[1]>.004&&x[1]<.996)]).filter(x=>x[1].length).map(([a,l])=>a==='Skor'?[a,l.sort((x,y)=>y[1]-x[1]).slice(0,6)]:[a,l]);
// doğrulanabilir mi: d = {iy, kk}. İlk yarı korneri hiçbir maçta doğrulanamadığı için yalnız bilgi olarak gösterilir
export const dogrular=(k,d={},bas=0)=>bas?!/^iy/.test(k)||!!d.iy:({gol:1,yari:d.iy,kor:d.kk,kart:d.kk})[alan(k)]?true:false;
export const macSonu=k=>alan(k)==='gol'||/^[02]$|^[HA][+-]|^[UA]\d/.test(k);

export function ad(k,h,a,bas=0){let m;const uz=x=>x==='U'?'üstü':'altı',tm={0:h+' kazanır',1:'Berabere biter',2:a+' kazanır'},ky={0:h+' önde',1:'berabere',2:a+' önde'};
  const S={d0:h+' kaybetmez',d2:a+' kaybetmez',d1:'Beraberlik olmaz',ust:'2,5 gol üstü',a2:'2,5 gol altı',a3:'3,5 gol altı',kg:'KG Var (iki takım da gol atar)',kgy:'KG Yok',tek:'Toplam gol tek',cift:'Toplam gol çift',gye:h+' gol yemez',gyd:a+' gol yemez',gy0:h+' gol yemeden kazanır',gy2:a+' gol yemeden kazanır',iy0:'İlk yarı '+h+' önde',iy1:'İlk yarı berabere',iy2:'İlk yarı '+a+' önde',iyd0:`İlk yarı ${h} geride olmaz`,iyd2:`İlk yarı ${a} geride olmaz`,iyd1:'İlk yarı berabere bitmez',iykg:'İlk yarı KG Var',iykgy:'İlk yarı KG Yok',y20:'İkinci yarıyı '+h+' kazanır',y21:'İkinci yarı berabere',y22:'İkinci yarıyı '+a+' kazanır',y2kg:'İkinci yarı KG Var',hykg:'Her iki yarıda KG Var',hye:h+' iki yarıda da gol atar',hyd:a+' iki yarıda da gol atar',kye:h+' iki yarıyı da kazanır',kyd:a+' iki yarıyı da kazanır',bye:h+' en az bir yarıyı kazanır',byd:a+' en az bir yarıyı kazanır',yc1:'İlk yarıda daha çok gol',yc2:'İkinci yarıda daha çok gol',yce:'İki yarıda eşit gol',ko0:h+' daha çok korner kullanır',ko1:'Korner sayısı eşit',ko2:a+' daha çok korner kullanır',ka0:h+' daha çok kart görür',ka1:'Kart sayısı eşit',ka2:a+' daha çok kart görür'};
  if(bas){if(m=k.match(/^(iy)?([HA])([+-]\d+\.5)$/))return`${m[1]?'İlk yarı ':''}${m[2]==='H'?h:a} ${v(m[3])}`;if(m=k.match(/^(iy)?([UA])(\d+\.5)$/))return`${m[1]?'İlk yarı toplam':'Toplam'} ${v(m[3])} ${uz(m[2])}`;if(m=k.match(/^([ed])([UA])(\d+\.5)$/))return`${m[1]==='e'?h:a} ${v(m[3])} sayı ${uz(m[2])}`;if(m=k.match(/^fk([02])_(\d+)-(\d+)$/))return`${m[1]==='0'?h:a} ${+m[3]>50?m[2]+' ve üstü':m[2]+'-'+m[3]} farkla kazanır`;return k==='iy0'?S.iy0:k==='iy2'?S.iy2:tm[k]||k}
  if(tm[k])return tm[k];if(S[k])return S[k];if(m=k.match(/^([HA])([+-]\d+\.5)$/))return`${m[1]==='H'?h:a} ${v(m[2])} handikap`;if(m=k.match(/^gr(\d)-(\d)$/))return`Toplam ${m[1]}-${m[2]} gol`;if(m=k.match(/^s(\d)-(\d)$/))return`Skor ${m[1]}-${m[2]}`;if(m=k.match(/^im([012])\/([012])$/))return`İlk yarı ${ky[m[1]]}, maç sonu ${tm[m[2]].toLocaleLowerCase('tr')===tm[1].toLocaleLowerCase('tr')?'berabere':tm[m[2]]}`;
  if(m=k.match(/^kg(y?)([UA])(\d\.5)$/))return`KG ${m[1]?'Yok':'Var'} ve ${v(m[3])} gol ${uz(m[2])}`;
  if(m=k.match(/^c([02])(kg|([UA])(\d\.5))$/))return`${tm[m[1]]} ve ${m[2]==='kg'?'KG Var':`${v(m[4])} gol ${uz(m[3])}`}`;if(m=k.match(/^hy([UA])(\d\.5)$/))return`Her iki yarı ${v(m[2])} gol ${uz(m[1])}`;
  if(m=k.match(/^(iye|iyd|iy|y2|g|e|d|koe|kod|ko|kae|kad|ka|ik)([UA])(\d+\.5)$/)){const b={g:['','gol'],e:[h,'gol'],d:[a,'gol'],iy:['İlk yarı','gol'],iye:['İlk yarı '+h,'gol'],iyd:['İlk yarı '+a,'gol'],y2:['İkinci yarı','gol'],ko:['','korner'],koe:[h,'korner'],kod:[a,'korner'],ka:['','kart'],kae:[h,'kart'],kad:[a,'kart'],ik:['İlk yarı','korner']}[m[1]];return`${b[0]?b[0]+' ':''}${v(m[3])} ${b[1]} ${uz(m[2])}`}return k}
