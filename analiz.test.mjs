import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {analiz,oynat,benzer,brier,logKayip,olc,veriPuani,guvenPuani,farkPuan,deger,performans,KAPSAM} from './analiz.mjs';

const SIMDI=Date.parse('2026-12-29T12:00Z'),S=36e5,iso=t=>new Date(t).toISOString().slice(0,16)+'Z';
const mac=(id,saat,p=[60,0,40])=>[id,'nb','nbA','nbB',iso(SIMDI+saat*S),p,0];
const veri=(M,ek={})=>({at:iso(SIMDI),SP:{bas:['Basketbol',['nb']]},T:{nbA:['A'],nbB:['B']},M,R:{},MU:{},MSIG:{},PZ:{},HZ:{},ORAN:{},AZ:[],G:{},...ek});

test('96 saat penceresi; başlamış, ertelenmiş (iptal), bitmiş ve verisi az maç dışarıda',()=>{
  const V=veri([mac('iyi',5),mac('sinir',96),mac('uzak',97),mac('basladi',-1),mac('simdi',0),mac('iptal',5),mac('bitti',5),mac('az',5)],{iptal:['iptal'],AZ:[mac('az',5)],R:{bitti:[1,0]}});
  assert.deepEqual(Object.keys(analiz({V,G:{}},SIMDI).M).sort(),['iyi','sinir'])});

test('eksik veri kaliteyi düşürür, uydurulmaz',()=>{
  const m=analiz({V:veri([mac('x',5)],{PZ:{x:1}}),G:{}},SIMDI).M.x;
  assert.deepEqual(m.md,{model:null,piyasa:null,benzer:null});assert.equal(m.fark,null);assert.equal(m.d,null);assert.equal(m.veri,0);assert.equal(m.risk,'Yüksek');
  for(const k of['model ayrımı','piyasa','benzer maç','takım geçmişi','sakatlık'])assert.ok(m.eksik.includes(k),k);
  const tam=analiz({V:veri([mac('x',5)],{MU:{x:3},MSIG:{x:14}}),G:{},modeller:{x:{s:[.6,0,.4],m:[.62,0,.38]}}},SIMDI).M.x;
  assert.ok(tam.veri>m.veri&&tam.guven>m.guven);
  assert.ok(veriPuani({model:1,piyasa:1,mac:10,liste:2,benzer:1})===100&&veriPuani({model:0,piyasa:0,mac:0,liste:0,benzer:0})===0)});

test('Brier ve log kaybı elle hesapla aynı',()=>{
  assert.ok(Math.abs(brier([.5,.3,.2],0)-(.25+.09+.04))<1e-12);
  assert.ok(Math.abs(logKayip([.5,.3,.2],2)+Math.log(.2))<1e-12);
  const o=olc([{p:[.8,0,.2],r:0,b:[.5,0,.5]},{p:[.6,0,.4],r:2,b:[.5,0,.5]}]);
  assert.equal(o.isabet,.5);assert.equal(o.brier,+((.08+.72)/2).toFixed(4));assert.equal(o.log,+((-Math.log(.8)-Math.log(.4))/2).toFixed(4));assert.equal(o.taban.brier,.5)});

test('modeller ayrışınca ve eksik oyuncu varken güven düşer',()=>{
  assert.equal(guvenPuani(.7,4,100),100);assert.equal(guvenPuani(.7,14,100),80);assert.equal(guvenPuani(.7,null,100,2),84);assert.equal(guvenPuani(.7,0,40),70);
  assert.equal(farkPuan([.6,.75,null]),15);assert.equal(farkPuan([.6,null,null]),null)});

test('benzer maçlar verilen andan sonrasını kullanmaz',()=>{
  const x=(t,ok)=>({s:'bas',lg:'nb',t,p:[.6,0,.4],sk:ok?[2,1]:[1,2]}),H=[...Array(40).fill(0).map(()=>x(SIMDI-9*S,true)),...Array(100).fill(0).map(()=>x(SIMDI+S,false))],q={s:'bas',lg:'nb',p:[.6,0,.4],k:'0'};
  assert.deepEqual(benzer(H,q,SIMDI),[1,40]);assert.equal(benzer(H.slice(1),q,SIMDI),null);
  const G={nb:Array.from({length:30},(_,i)=>[i,new Date(SIMDI+(i-20)*864e5).toISOString().slice(0,16),1,2,100,90,'F',0])},SP={bas:['',['nb']]};
  assert.ok(oynat(G,SP,SIMDI).every(h=>h.t<SIMDI))});

test('beklenen değer yalnızca 3 saatten yeni gerçek fiyatla',()=>{
  const o={updatedAt:SIMDI-S,moneyline:[2,null,1.8]};
  assert.equal(deger(o,'0',.6,SIMDI),.2);assert.equal(deger({...o,updatedAt:SIMDI-4*S},'0',.6,SIMDI),null);assert.equal(deger(undefined,'0',.6,SIMDI),null);assert.equal(deger(o,'kg',.6,SIMDI),null)});

test('performans yalnızca sonucu olan maçları sayar',()=>{
  const P=performans(veri([mac('a',-30),mac('b',-30),mac('c',5)],{R:{a:[100,90],b:[80,90]}}),{});
  assert.equal(P.toplam.n,2);assert.equal(P.toplam.isabet,.5)});

test('depo verisinde çıktı şeması',()=>{
  const oku=f=>existsSync(f)?JSON.parse(readFileSync(f,'utf8').replace(/^window\.\w+=/,'').replace(/;\s*$/,'')):undefined;
  const V=oku('veri.js'),now=Date.parse(V.at);
  const A=analiz({V,T:oku('tenis.js'),saha:oku('saha.js'),eksik:oku('eksik.js'),G:oku('gecmis.json'),modeller:oku('modeller.json'),takim:oku('takim.json'),tguc:oku('tenis-guc.json'),dunya:oku('dunya-lig.json')},now);
  assert.equal(A.surum,'2027.1');assert.equal(A.KAPSAM,KAPSAM);assert.ok(A.P.toplam.n>0);
  const l=Object.values(A.M);assert.ok(l.length>0);
  for(const m of l){
    assert.deepEqual(Object.keys(m),['s','lg','t','k','p','md','fark','guven','veri','risk','d','eksik','alt','kaynak','at']);
    const t=Date.parse(m.t);assert.ok(t>now&&t<=now+96*S);assert.ok(KAPSAM[m.s]);assert.ok(m.p>0&&m.p<=1);assert.ok(m.alt.length<=2);
    for(const v of[m.guven,m.veri])assert.ok(Number.isInteger(v)&&v>=0&&v<=100);
    assert.ok(['Düşük','Orta','Yüksek'].includes(m.risk));if(m.md.benzer)assert.ok(m.md.benzer[1]>=40)}
  assert.ok(Buffer.byteLength(JSON.stringify(A))<5e5)});

test('gol yönü: bol gol beklenen maçta gol altı, az gol beklenen maçta 2,5 üst önerilmez',async()=>{const {oku,maclar,ihtimal}=await import('./hesap.mjs'),V=oku(),B=new Map(maclar(V).map(m=>[m.id,m])),A=JSON.parse(readFileSync('analiz.json','utf8'));let n=0;for(const[i,a]of Object.entries(A.M)){const m=B.get(i);if(a.s!=='fut'||!m)continue;n++;const u=ihtimal(m,'ust')>=.5;for(const[t]of a.alt)assert.ok(u?!/gol altı/.test(t):!/2,5 gol üstü|iki takım/i.test(t),i+t)}assert.ok(n>0)});
