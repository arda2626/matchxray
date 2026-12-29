// SPOR UZMANLARI: normal kod, yapay zekâ çağrısı yok. Her uzman aynı maçın kendi içindeki bütün yüzdelerini denetler.
// Girdi: m (hesap.mjs maclar), a (analiz.json kaydı), V (veri.js). Çıktı: {b: bulgular, c: çelişkiler, ac: açıklama gerektirenler}. Olmayan veri uydurulmaz, eksik listesi analiz.json'dan gelir
import {ihtimal,ortak,Fi} from './hesap.mjs';
const y=v=>Math.round(v*100),FARK=.06;
const vset=p=>{const a=Math.max(.2+.2*p,-.07+.81*p),c=.5-.43*p;return[a,1-a-c,c].map(v=>p*v)};
function futbol(m,a){const b=[],c=[],ac=[],s=ortak(m),P=f=>s.reduce((v,[h,d,q])=>v+(f(h,d)?q:0),0),fav=m.p[0]>=m.p[2]?0:2,ara=Math.abs(m.p[0]-m.p[2]),ust=ihtimal(m,'ust'),t=s[0],ts=t[0]>t[1]?0:t[0]===t[1]?1:2,fs=s.find(([h,d])=>fav?d>h:h>d);
  b.push(['beklenen gol',+(m.l[0]+m.l[1]).toFixed(1)],['en olası skor',t[0]+'-'+t[1]],['favori kazanırsa',fs[0]+'-'+fs[1]]);
  // favori ile en olası skor: yakın maçta beraberlik normaldir, açıklanır; açık favoride çelişkidir
  if(ts!==1&&ts!==fav&&ara>=6)c.push('en olası skor favoriyle uyuşmuyor');else if(ts===1&&ara>=6)(ara>=45?c:ac).push('en olası tek skor beraberlik, toplamda favori önde');
  if(ust>=.6&&t[0]+t[1]<2||ust<=.4&&t[0]+t[1]>2)c.push('gol beklentisi ile skor uyuşmuyor');
  if(ust>=.58&&/^(a2|a3)$/.test(a.k)||ust<=.42&&/^(ust|kg)$/.test(a.k))c.push('tahmin gol beklentisine ters');
  if(Math.abs(P((h,d)=>h>d)-m.p[0]/100)>.01||Math.abs(P((h,d)=>h+d>2)-ust)>.01)c.push('marketler ortak dağılıma uymuyor');
  return{b,c,ac}}
// sayı ve gol farkı olan iki yollu sporlar: kazanan, beklenen fark ve toplam birbirini tutmalı
const farkli=ad=>(m,a,V)=>{const b=[],c=[],ac=[],mu=V.MU?.[m.id],sg=V.MSIG?.[m.id],to=V.TO?.[m.id]??V.TG?.[m.id]??V.MTOTAL?.[m.id];if(mu!=null){b.push(['beklenen '+ad+' farkı',+Math.abs(mu).toFixed(1)]);const q=sg?Fi(mu/sg):null,p=(m.p[0]+m.p[1]/2)/100;
    if(q!=null&&Math.abs(q-p)>.12)c.push('kazanma yüzdesi ile beklenen fark uyuşmuyor');if(q!=null&&Math.abs(q-.5)>FARK&&Math.abs(p-.5)>FARK&&q>.5!==p>.5)c.push('fark başka takımı gösteriyor')}
  if(to!=null){b.push(['beklenen toplam '+ad,Math.round(to*10)/10]);if(!(to>0)||mu!=null&&Math.abs(mu)>to)c.push('toplam ile fark uyuşmuyor')}return{b,c,ac}};
function setli(m){const p=m.p[0]/100,c=[],A=vset(p),B=vset(1-p),t=A.reduce((x,v)=>x+v,0);if(m.s==='vol'&&Math.abs(t-p)>.01)c.push('set yüzdeleri kazanma yüzdesine uymuyor');
  return{b:m.s==='vol'?[['set vermeden biter',y(A[0]+B[0])],['son sete gider',y(A[2]+B[2])]]:[],c,ac:[]}}
const ortakU=()=>({b:[],c:[],ac:[]});
// yeni spor eklemek için bir satır yeter; kendi uzmanı olmayan spor ortak uzmana gider
export const UZMAN={fut:['Futbol uzmanı',futbol],bas:['Basketbol uzmanı',farkli('sayı')],ame:['Amerikan futbolu uzmanı',farkli('sayı')],hok:['Hokey uzmanı',farkli('gol')],vol:['Voleybol uzmanı',setli],ten:['Tenis uzmanı',setli],diger:['Ortak uzman',ortakU]};
