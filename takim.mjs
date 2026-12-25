// takim.json: takım sayfasının verisi. node takim.mjs yeni.json (ihtimal.mjs'ten sonra)
// S: takım → {e,d: lig maçları [G,B,M,attığı,yediği], o: futbolda [maç, 3+ gol, iki takım da attı, gol yemedi, gol atamadı], r: son 10 maç [gün, lig, rakip, evinde, attığı, yediği, uzatma]}
// I: kaynaktaki takım numarası → takım, N: uygulamada olmayan rakiplerin adı
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {oku} from './hesap.mjs';
import {BASEK,VOLL as VOLA,SPD} from './ligler.mjs';
const VOLL=[...VOLA,...SPD];const V=oku(),G=JSON.parse(readFileSync('gecmis.json','utf8')),Y=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):{},E=existsSync('takim.json')?JSON.parse(readFileSync('takim.json','utf8')):{I:{},N:{}},AY=['nb','nf','nh','el',...BASEK,...VOLL];
const I=E.I,N=E.N,kn=(l,i)=>(AY.includes(l)?l:'f')+i;
for(const[i,k]of Object.entries(Y.no||{}))I[i]=k;
for(const x of Y.mac||[])if(x.ki){I[kn(x.lg,x.ki[0])]=x.h;I[kn(x.lg,x.ki[1])]=x.a}
for(const l of V.GC||[])for(const m of G[l]||[])for(const t of[m[2],m[3]])I[kn(l,t)]??=l+t.toString(36).toUpperCase().padStart(2,'0');
for(const i in I)if(!V.T[I[i]])delete I[i];
// kulüp hem kendi liginde hem Avrupa'da aynı anahtarı taşır
const K={};for(const[i,k]of Object.entries(I))K[k]=i;
const lig=k=>/^[A-Z]/.test(k)?'en':k.slice(0,2),sez=t=>new Date(t-181*864e5).getUTCFullYear(),bu=sez(Date.now()),M={};
for(const[l,L]of Object.entries(G))for(const m of L){if(sez(+new Date(m[1]+'Z'))!==bu)continue;for(const[a,b,ev]of[[2,3,1],[3,2,0]])(M[kn(l,m[a])]??=[]).push([m[1].slice(0,10),l,kn(l,m[b]),m[7]?2:ev,m[a+2],m[b+2],/OT|SO|AET|PEN|OVERTIME|SHOOT/.test(m[6])?1:0])}
const S={},yok=new Set();for(const q in Y.ad||{})if(!N[q])N[q]=Y.ad[q];
for(const[k,i]of Object.entries(K)){const L=(M[i]||[]).sort((a,b)=>a[0]<b[0]?-1:1),c=L.filter(m=>m[1]===lig(k)),t=f=>{const x=c.filter(f);return[x.filter(m=>m[4]>m[5]).length,x.filter(m=>m[4]===m[5]).length,x.filter(m=>m[4]<m[5]).length,x.reduce((s,m)=>s+m[4],0),x.reduce((s,m)=>s+m[5],0)]};if(!L.length)continue;
  const s=S[k]={e:t(m=>m[3]===1),d:t(m=>m[3]!==1)};if(i[0]==='f'){const n=f=>c.filter(f).length;s.o=[c.length,n(m=>m[4]+m[5]>2),n(m=>m[4]&&m[5]),n(m=>!m[5]),n(m=>!m[4])]}
  // z: eğilimler için son 20 maç, [evinde, attığı, yediği] art arda, en yeni başta
  s.z=L.slice(-20).reverse().flatMap(m=>[m[3]===1?1:0,m[4],m[5]]);s.r=L.slice(-10).reverse().map(m=>[m[0],m[1],I[m[2]]||m[2],...m.slice(3)]);for(const m of s.r)if(!V.T[m[2]]&&!N[m[2]])yok.add(m[2])}
const YOL={nb:'basketball/nba',nf:'football/nfl',nh:'hockey/nhl',gl:'basketball/nba-development',bl:'basketball/nbl'};let bul=0;
for(const q of[...yok].slice(0,150)){const l=AY.find(a=>q.startsWith(a)&&/^\d/.test(q.slice(2)));if(l==='el'||VOLL.includes(l)||!l&&+q.slice(1)>1e7)continue;try{const j=await(await fetch(`https://site.api.espn.com/apis/site/v2/sports/${l?YOL[l]:'soccer/all'}/teams/${q.slice(l?2:1)}`,{signal:AbortSignal.timeout(9e3)})).json(),n=j.team?.displayName;if(n){N[q]=n.replace(/[<>&"]/g,'').slice(0,40);bul++}}catch(e){}}
const ger=new Set(Object.values(S).flatMap(s=>s.r.map(m=>m[2])));for(const q in N)if(!ger.has(q))delete N[q];
writeFileSync('takim.json','{"S":{\n'+Object.entries(S).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n},\n"I":'+JSON.stringify(I)+',\n"N":'+JSON.stringify(N)+'}\n');
console.log(`::notice::Takım: ${Object.keys(S).length} takım, ${Object.keys(V.T).filter(k=>!S[k]).length} takımın geçmişi yok, ${bul} ad bulundu, ${yok.size-bul} ad eksik`);
