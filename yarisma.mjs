// "xRay'i geçebilir misin?" yarışması: yarisma.json. node yarisma.mjs (guncelle.mjs ve ihtimal.mjs'ten sonra)
// S: tur → {t: ilk maç, m: [[id, ev, dep, başlama, lig, ev forması, dep forması, [ev,berabere,dep]]]}. İlk maç başlayınca yeni tur açılır; son 8 tur saklanır ki eski bağlantılar sonucu göstersin
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {oku,maclar} from './hesap.mjs';
const V=oku(),n=Date.now(),SA=36e5,D='yarisma.json',J=existsSync(D)?JSON.parse(readFileSync(D,'utf8')):{S:{},R:{}},L={tr:9,cl:9,ue:7,en:7,es:6.5,it:6,de:5.5,fr:5,nb:2,el:4},
  BUY=/^(Galatasaray|Fenerbahçe|Beşiktaş|Trabzonspor|Real Madrid|Barcelona|Atl[eé]tico( Madrid)?|Manchester|Liverpool|Arsenal|Chelsea|Tottenham|Newcastle|Bayern|Borussia Dortmund|Dortmund|Juventus|Inter|Milan|AC Milan|Napoli|Roma|Paris|PSG|Los Angeles Lakers|Golden State|Boston|Anadolu Efes)/;
const r3=p=>{const q=p.map(Math.floor),o=[0,1,2].sort((a,b)=>p[b]-q[b]-(p[a]-q[a]));let k=100-q[0]-q[1]-q[2];for(const i of o)if(k-->0)q[i]++;return q.map(x=>Math.min(99,x))};
const son=Object.keys(J.S).sort().at(-1);
if(!son||J.S[son].t<n+30*6e4){const kul=new Set(Object.values(J.S).flatMap(s=>s.m.map(m=>m[0]))),pn=m=>L[m.lg]+[m.h,m.a].filter(k=>BUY.test(V.T[k][0])).length*4+(1-Math.abs(m.p[0]-m.p[2])/100)*2;
  // önce hepsi aynı günde olan 5 maç aranır; yoksa pencere büyür
  let s=[];for(const[alt,saat]of[[26,48],[14,48],[9,72],[9,100],[6,160]]){const w=maclar(V).filter(m=>L[m.lg]&&!kul.has(m.id)&&!V.R[m.id]&&m.t>n+alt*SA&&m.t<n+saat*SA).sort((a,b)=>pn(b)-pn(a));s=[];for(const m of w)if(s.length<5&&s.filter(x=>x.lg===m.lg&&m.lg==='nb').length<2)s.push(m);if(s.length===5)break}
  if(s.length===5){s.sort((a,b)=>a.t-b.t);const no=new Date(n+3*SA).toISOString().slice(2,10).replace(/-/g,'')+String.fromCharCode(97+new Date(n).getUTCHours());J.S[no]={t:s[0].t,m:s.map(m=>[m.id,V.T[m.h][0],V.T[m.a][0],m.t,V.LG[m.lg],V.KIT[m.h],V.KIT[m.a],m.s==='fut'?r3(m.p):[r3(m.p)[0],0,100-r3(m.p)[0]]])}}}
const K=Object.keys(J.S).sort().slice(-8);J.S=Object.fromEntries(K.map(k=>[k,J.S[k]]));const I=new Set(K.flatMap(k=>J.S[k].m.map(m=>m[0])));J.R=Object.fromEntries(Object.entries({...J.R,...V.R}).filter(([i])=>I.has(i)));
// formanın deseni ve kısa adı için: m[8]=[ev kodu, dep kodu, ev deseni, dep deseni]
const PD=Object.fromEntries(Object.entries(V.PT||{}).flatMap(([p,l])=>l.map(k=>[k,p]))),BM=Object.fromEntries(V.M.map(m=>[m[0],m]));for(const k of K)for(const m of J.S[k].m)if(!m[8]&&BM[m[0]]){const[,,h,a]=BM[m[0]];m[8]=[h,a,PD[h]||'',PD[a]||'']}
{const no=K.at(-1);writeFileSync('yarisma.js','window.YRJ='+JSON.stringify(no?[no,J.S[no].t]:[])+';\n')}writeFileSync(D,JSON.stringify(J)+'\n');console.log('::notice::Yarışma turu: '+K.at(-1)+', '+(J.S[K.at(-1)]?.m||[]).map(m=>m[1]+'-'+m[2]).join(', '));
