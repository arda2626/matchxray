// KUPON KURALI (kullanıcı kararı): 2 maç en az 1,50; 3 ve daha çok maç en az 2,00 denk oran. İhtimaller çarpımı bu yüzden 2 maçta en çok 1/1,5, 3+ maçta en çok 1/2 olabilir
export const SINIR=n=>n<3?1/1.5:1/2;
// Yalnız bilinen ligler; ilk sıradakiler öne alınır
export const BUYUK=new Set(['tr','cl','ue','en','nb','el','es','it','de','fr']),BILINEN=new Set([...BUYUK,'nl','pt','be','sc','ch','nf','nh','va','vb']);
// A: [{id,p,q,s}] adaylar, n: maç sayısı. Sınırı geçen (oranı yeten) birleşimlerden oranı gereğinden çok yükseltmeyenler alınır, içlerinden en güvenilir (q) olan seçilir. ayri: her maç başka spordan
export function sec(A,n,ayri,alt=n<3?.9:.86){const U=SINIR(n)+1e-9,L=U*alt;let b=null;A=A.filter(o=>o.p<=.93&&o.p>=(n<3?.66:.72)).sort((x,y)=>y.q-x.q).slice(0,n<3?160:70);
  const re=(i,l,p,q)=>{if(l.length===n){if(p>U||p<L)return;if(!b||q>b.q)b={q,l:[...l]};return}if(p<L)return;for(let j=i;j<A.length;j++){const o=A[j];if(l.some(x=>x.id===o.id||ayri&&x.s===o.s))continue;l.push(o);re(j+1,l,p*o.p,q+o.q);l.pop()}};re(0,[],1,0);return b?.l||null}
