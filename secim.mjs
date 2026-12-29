// KUPON KURALI (kullanıcı kararı): 2 maç en az 1,50; 3 ve daha çok maç en az 2,00 denk oran. İhtimaller çarpımı bu yüzden 2 maçta en çok 1/1,5, 3+ maçta en çok 1/2 olabilir
export const SINIR=n=>n<3?1/1.5:1/2;
// Bilinen ligler öne alınır; ilk sıradakiler en önde
export const BUYUK=new Set(['tr','cl','ue','en','nb','el','es','it','de','fr']),BILINEN=new Set([...BUYUK,'nl','pt','be','sc','ch','nf','nh','va','vb']);
// GÜVENİLİR ALT LİGLER: geçen yıl en az 150 denemede (voleybolda 40) yazılan ihtimal kadar ya da daha çok tutan, en az %81 bulan ligler. Bilinen liglerle aynı oranda tuttular (%82).
// Daha sıkı şartla girerler: ihtimal en az %76 ve iki takımın son maçları tahmini en az %70 desteklemeli
export const ALT_=new Set('no za ap ab ar ib cn db sa us gr nd uo bo hn sk lo py co pe gt br dk vc vg vh'.split(' ')),ALT_P=.76,ALT_F=.7;
// A: [{id,p,q,s}] adaylar, n: maç sayısı. Sınırı geçen (oranı yeten) birleşimlerden oranı gereğinden çok yükseltmeyenler alınır, içlerinden en güvenilir (q) olan seçilir. ayri: her maç başka spordan
export function sec(A,n,ayri,alt=n<3?.9:.86){const U=SINIR(n)+1e-9,L=U*alt;let b=null;A=A.filter(o=>o.p<=.93&&o.p>=(n<3?.66:.72)).sort((x,y)=>y.q-x.q).slice(0,n<3?160:70);
  const re=(i,l,p,q)=>{if(l.length===n){if(p>U||p<L)return;if(!b||q>b.q)b={q,l:[...l]};return}if(p<L)return;for(let j=i;j<A.length;j++){const o=A[j];if(l.some(x=>x.id===o.id||ayri&&x.s===o.s))continue;l.push(o);re(j+1,l,p*o.p,q+o.q);l.pop()}};re(0,[],1,0);return b?.l||null}
// GOL KUPONLARI: her maçta başka bir gol tahmini. K: denenecek tahmin takımları, alt: bir maçın en düşük ihtimali. Sınırı (SINIR) geçenlerden en güçlü birleşim seçilir
export const GOL={gk2:{n:2,K:[['ust','kg'],['ust','i1'],['kg','i1']],alt:.42},/* kullanıcı kararı: üç maç, her biri 1,50-2,00, toplamı 3-7 denk oran */gk3:{n:3,K:[['ust','kg','i1'],['ust','kg','o3'],['ust','kg','ust'],['kg','ust','kg']],alt:.5,ust:1/1.5,en:1/7,cok:1/3},ak3:{n:3,K:[['a2','a3','i0']],alt:.5},iy5:{n:2,K:[['i2','i2']],alt:.6},iya:{n:2,K:[['i0','i0']],alt:.6},iyk:{n:2,K:[['i1','i0']],alt:.4}};
export function golSec({n,K,alt,ust=.93,en=0,cok=1},A){let b=null;for(const ks of K){const L=ks.map(k=>A(k).filter(o=>o.p>=alt&&o.p<=ust).sort((x,y)=>y.q-x.q).slice(0,24)),re=(i,l,p,q)=>{if(i===n){if(p<=Math.min(cok,SINIR(n))&&p>=en&&(!b||q>b.q))b={q,l:[...l]};return}for(const o of L[i]){if(l.some(x=>x.id===o.id))continue;l.push(o);re(i+1,l,p*o.p,q*o.q);l.pop()}};re(0,[],1,1)}return b?.l||null}
// KOMBİN (kullanıcı kararı): 2-10 denk oran arası karışık kuponlar. Her maçta başka tür tahmin, en az iki spor. A: [{id,s,t,k,p,q}] (t: tahmin türü). Aynı spor ve türden tek seçim girer
export const KOMBIN={ko1:{n:3,en:2.8,cok:3.8},ko2:{n:3,en:4.5,cok:6},ko3:{n:4,en:7,cok:10}};
export function komSec({n,en,cok},A,iki=1){const g={};for(const o of [...A].sort((x,y)=>y.q-x.q)){if(o.p<.48||o.p>.85)continue;const l=g[o.s+o.t]??=[];if(l.length<7)l.push(o)}const G=Object.values(g).sort((a,b)=>b[0].q-a[0].q).slice(0,9),U=1/en,D=1/cok;let b=null;
  const re=(i,l,p,q)=>{if(p<D)return;if(l.length===n){if(p>U||iki&&new Set(l.map(o=>o.s)).size<2)return;if(!b||q>b.q)b={q,l:[...l]};return}for(let j=i;j<G.length;j++)for(const o of G[j]){if(l.some(x=>x.id===o.id))continue;l.push(o);re(j+1,l,p*o.p,q*o.q);l.pop()}};re(0,[],1,1);return b?.l||null}
// ORAN LİSTELERİ (kullanıcı kararı, 26 Aralık 2026): denk oranı 2, 3-5 ve 5-10 olan üst / alt / karşılıklı gol karışık listeler. Tür başına en az bir maç; aralığa girenlerden tutma ihtimali en yüksek birleşim seçilir. A: [{id,t,k,p,q}] (t: u üst, a alt, k karşılıklı gol, w maç sonucu)
export const ORANLI={o2:{en:2,cok:3,K:['uk','ak','ua']},o3:{en:3,cok:5,K:['uak','uuk','uka','ukk']},o5:{en:5,cok:10,K:['uakw','uakk','uuak','uukk']}};
export function oranSec({en,cok,K},A){const L={};for(const o of [...A].sort((x,y)=>y.q-x.q)){if(o.p<.5||o.p>.85)continue;const l=L[o.t]??=[];if(l.length<14)l.push(o)}let b=null;const U=1/en,D=1/cok;
  for(const s of K){const re=(i,l,p,q)=>{if(p<D)return;if(i===s.length){if(p<=U&&(!b||q>b.q))b={q,l:[...l]};return}for(const o of L[s[i]]||[]){if(l.some(x=>x.id===o.id))continue;l.push(o);re(i+1,l,p*o.p,q*o.q);l.pop()}};re(0,[],1,1)}return b?.l||null}

// 2 ORAN SERİSİ (kullanıcı kuralı, 30 Aralık 2026): hedef toplam denk oran 2,00, maç sayısı serbest. tekO: tek başına hedefi bulan tahmin. Listeden bir maç çıkınca oran hâlâ 2'nin üstündeyse o maç gereksizdir, liste kurulmaz.
// Birleşimlerden tutma ihtimali yüksek, son maçları daha çok destekleyen ve az maçlı olan seçilir. A: [{id,p,q?,rs:{ort}}]
export const IKI={en:2,cok:2.35,n:5},tekO=o=>o.p<=1/IKI.en&&o.p>=1/IKI.cok;
export function listeKur(A,{en,cok,n}=IKI){const U=1/en+1e-9,D=1/cok,puan=l=>l.reduce((s,o)=>s*o.p*((o.q??o.p)/o.p),1)*(.9+.2*l.reduce((s,o)=>s+(o.rs?.ort??0),0)/l.length)*.98**(l.length-1);let b=null;const bak=l=>{const v=puan(l);if(!b||v>b.v)b={v,l:[...l]}};
  for(const o of A)if(tekO(o))bak([o]);const C=A.filter(o=>!tekO(o)).sort((x,y)=>(y.q??y.p)-(x.q??x.p)).slice(0,26),re=(i,l,p)=>{if(l.length>1&&p<=U){if(l.every(o=>p/o.p>U))bak(l);return}if(l.length===n)return;for(let j=i;j<C.length;j++){const o=C[j];if(p*o.p<D||l.some(x=>x.id===o.id))continue;l.push(o);re(j+1,l,p*o.p);l.pop()}};re(0,[],1);return b?.l||null}
