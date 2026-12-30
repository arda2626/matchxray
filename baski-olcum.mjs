// BASKI ÖLÇÜMÜ (kullanıcı isteği, 30 Aralık 2026). Yalnız ölçüm: sitede gösterilmez, tahmine, seriye, Telegram'a girmez.
// Soru: son 10 dakikada baskılı olan takım (baski.js kuralı) sonraki 10 dakikada, maçın genelinde benzer oynayan ama o an baskılı olmayan takımlardan daha sık gol atıyor mu?
// Girdi: biten maçlar ve gol dakikaları (SportScore), dakika kayıtları (servisin /grafik cevabı, 3 gün saklanır). Çıktı: verilen klasöre baski-olcum.json ve RAPOR.md ("baski-olcum" dalı, baski-olcum.yml).
// Kurallar baştan sabittir; kayıttaki özet uyuşmazsa çalışmaz. node baski-olcum.mjs <klasör>
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';import './baski.js';
const hesap=globalThis.BASKI_HESAP;
export const KURAL=Object.freeze({surum:'B1',dk:[20,30,60,70,80],/* 40 ve 50 yok: pencere devre arasına düşer */ufuk:10,pay:[.4,.6],yeter:200,ornek:2000,enCok:400});
export const ozet=()=>createHash('sha256').update(JSON.stringify(KURAL)+hesap+globalThis.BASKI_TEMIZ).digest('hex').slice(0,16);
// goller son skorla tutmuyorsa null: eksik olay listesiyle ölçüm yapılmaz
export function goller(m){const g=(m.incidents||[]).filter(i=>i.is_goal&&Number.isFinite(parseInt(i.time))).map(i=>[parseInt(i.time),i.side==='home'?0:1]),s=[m.home_score,m.away_score].map(x=>x==null||x===''?NaN:+x);return s.every(Number.isInteger)&&[0,1].every(i=>g.filter(x=>x[1]===i).length===s[i])?g:null}
// maçtan örnekler: [dk, baskı -1|0|1, son 10 dk tehlikeli atak ev, dep, o ana kadar tehlikeli atak ev, dep, sonraki pencerede gol ev, dep]
// yalnız o dakikaya kadarki kayıt kullanılır; sonraki dakikalar kesilir
export function ornekle(g,gol){const o=[];for(const d of KURAL.dk){const l=(g.l||[]).filter(r=>r[0]>0&&r[0]<=d),k=(g.k||[]).filter(r=>r[0]<=d),s=l.at(-1);if(!s)continue;const h=hesap({l,k},d);if(!h||!(s[3]+s[4]))continue;
  const G=i=>+gol.some(([t,y])=>y===i&&t>d&&t<=d+KURAL.ufuk);o.push([d,h.y,...h.t,s[3],s[4],G(0),G(1)])}return o}
// takım satırları: {dk, pay dilimi, baskılı mı, gol}
const satir=M=>M.flatMap((m,i)=>m.o.flatMap(([d,y,,,a,b,g,h])=>[[a/(a+b),y===0,g],[b/(a+b),y===1,h]].map(([p,bs,go])=>({i,q:d+'|'+KURAL.pay.filter(x=>p>=x).length,bs,go}))));
// fark: baskılıların gol oranı eksi, aynı dakika ve aynı genel üstünlükteki baskısızların oranı
function fark(L,w){const C={};for(const x of L)if(!x.bs){const c=C[x.q]??=[0,0],k=w?w[x.i]:1;c[0]+=k;c[1]+=k*x.go}let n=0,g=0,b=0;for(const x of L)if(x.bs){const c=C[x.q],k=w?w[x.i]:1;if(!c||c[0]<1||!k)continue;n+=k;g+=k*x.go;b+=k*c[1]/c[0]}return n?{n,gol:g/n,beklenen:b/n,fark:(g-b)/n}:null}
export function degerlendir(M){M=M.filter(m=>m.o.length);const L=satir(M),r=fark(L),y=x=>+(x*100).toFixed(1);if(!r)return{mac:M.length,ornek:0,durum:'veri bekleniyor'};
  let h=7;const rs=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},F=[];// aralık maç maç yeniden örneklenerek bulunur: aynı maçın örnekleri birbirine bağlıdır
  for(let t=0;t<KURAL.ornek;t++){const w=Array(M.length).fill(0);for(let i=0;i<M.length;i++)w[rs()*M.length|0]++;const f=fark(L,w);if(f)F.push(f.fark)}F.sort((a,b)=>a-b);const al=y(F[F.length*.025|0]),us=y(F[Math.min(F.length-1,F.length*.975|0)]),yet=M.length>=KURAL.yeter;
  return{mac:M.length,ornek:r.n,gol:y(r.gol),beklenen:y(r.beklenen),fark:y(r.fark),aralik:[al,us],durum:!yet?`az veri (${M.length}/${KURAL.yeter} maç), sonuç çıkarılmaz`:al>0?'baskı fark yaratıyor':us<0?'baskı ters yönde':'fark kanıtlanmadı'}}
export const rapor=s=>`# Baskı ölçümü\n\nSoru: son 10 dakikada baskılı takım, sonraki ${KURAL.ufuk} dakikada benzer takımlardan daha sık gol atıyor mu?\n\n- Ölçülen maç: ${s.mac}\n- Baskılı an: ${s.ornek}\n`+(s.ornek?`- Baskılı takım gol attı: %${s.gol}\n- Baskı olmasa beklenen: %${s.beklenen}\n- Fark: ${s.fark} puan (%95 aralık ${s.aralik.join(' ile ')})\n`:'')+`- Durum: ${s.durum}\n\nYalnız ölçümdür. Tahmine girmesi en az ${KURAL.yeter} maç ve ayrıca kullanıcı onayı ister.\n`;
// al: adresten json okuyan işlev (sınamada sahte kaynak verilir)
export async function calis({E={},al,now=Date.now(),bekle=300}){if(E.kural&&E.kural!==ozet())throw Error('Baskı ölçümünün kuralı kayıttakinden farklı, çalışma durduruldu.');
  const M=structuredClone(E.M||{}),B=Object.fromEntries(Object.entries(E.B||{}).filter(([,t])=>now-t<5*864e5)),gun=i=>new Date(now-i*864e5).toISOString().slice(0,10),say={liste:0,yeni:0,verisiz:0,golEksik:0,hata:0},dur=()=>new Promise(r=>setTimeout(r,bekle)),W=[];
  for(const g of[gun(2),gun(1),gun(0)])try{for(const x of(await al(`https://sportscore.com/api/v1/fixtures/?sport=football&date=${g}&limit=500`)).matches||[]){const i=String(x.url).split('/').filter(Boolean).at(-1);if(x.status==='finished'&&/^finished$/i.test(x.status_text||'')&&/^[a-z0-9]{8,24}$/.test(i)&&now-new Date(x.time)<66*36e5&&!M[i]&&!B[i]&&!W.some(w=>w[0]===i))W.push([i,x])}}catch(e){say.hata++}
  say.liste=W.length;for(const[i,x]of W.slice(0,KURAL.enCok)){try{const g=await al('https://matchxray-api.ardarn26.workers.dev/grafik?m='+i);if((g.l||[]).length<5){B[i]=now;say.verisiz++;await dur();continue}
      const m=(await al(`https://sportscore.com/api/widget/match/?sport=football&id=${i}&src=matchxray.app`)).match,gol=m?.status==='finished'&&goller(m);if(!gol){B[i]=now;say.golEksik++;await dur();continue}
      M[i]={t:+new Date(x.time),lg:x.competition||'',ad:[x.home,x.away],s:[+m.home_score,+m.away_score],o:ornekle(g,gol)};say.yeni++}catch(e){say.hata++}await dur()}
  return{surum:KURAL.surum,kural:ozet(),at:now,say,ozet:degerlendir(Object.values(M)),M,B}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const d=process.argv[2];if(!d)throw Error('klasör gerekli');const f=d+'/baski-olcum.json',E=existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},
  al=async u=>{const r=await fetch(u,{headers:{'user-agent':'matchxray.app',origin:'https://matchxray.app'},signal:AbortSignal.timeout(3e4)});if(!r.ok)throw Error(u+' '+r.status);return r.json()},S=await calis({E,al});
  writeFileSync(f,JSON.stringify(S)+'\n');writeFileSync(d+'/RAPOR.md',rapor(S.ozet));console.log(JSON.stringify({...S.say,...S.ozet}));if(S.say.hata&&!S.say.yeni&&!S.say.verisiz&&S.say.hata>2)process.exitCode=1}
