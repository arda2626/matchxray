import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
const m={exports:{}};new Function('module',readFileSync('denk.js','utf8'))(m);const{DENK,ATIS,ATISY}=m.exports,top=r=>[0,1].map(i=>r.o.reduce((a,x)=>a+x[i],0));
test('kullanıcının ekranı: hücreler 70, skor 72 (Raptors - Clippers)',()=>{const r=DENK([[33,29],[27,18],[26,23]],[86,72],3);assert.deepEqual(r,{o:[[33,29],[27,18],[26,25]],s:[86,72]});assert.deepEqual(top(r),r.s)});
test('hücreler ilerideyse skor onlara uyar',()=>assert.deepEqual(DENK([[33,29],[27,18]],[58,47],2).s,[60,47]));
test('eşitse dokunulmaz',()=>assert.deepEqual(DENK([[10,8]],[10,8],1),{o:[[10,8]],s:[10,8]}));
test('yeni çeyreğin ilk sayısı yeni sütuna yazılır',()=>assert.deepEqual(DENK([[30,20]],[32,20],2).o,[[30,20],[2,0]]));
test('eksik çeyrek uydurulmaz',()=>assert.deepEqual(DENK([[30,20]],[80,70],3),{o:[[30,20]],s:[80,70]}));
const P=(no,kac,gir,x={})=>({sa:true,ev:true,kim:'J. Duren',q:2,z:'4:01',no,kac,gir,...x});
test('ilk kaçar ikinci girerse 1/2 yazar, 2/2 değil',()=>{const L=[P(1,2,false),P(2,2,true)];assert.deepEqual(ATISY(ATIS(L,0),false),{on:'1. serbest atış',son:'1. serbest atış kaçtı',top:''});assert.deepEqual(ATISY(ATIS(L,1),true),{on:'2. serbest atış',son:'2. serbest atış girdi',top:'1/2 isabet'})});
test('ikisi de girerse 2/2; üç atışta 2/3; araya başka olay girse de sayılır',()=>{assert.equal(ATISY(ATIS([P(1,2,true),P(2,2,true)],1),true).top,'2/2 isabet');assert.equal(ATISY(ATIS([P(1,3,true),P(2,3,false),{olay:'Oyuncu değişikliği'},P(3,3,true)],3),true).top,'2/3 isabet')});
test('tek atış ve aynı anda iki ayrı faul karışmaz',()=>{assert.equal(ATISY(ATIS([P(1,1,true)],0),true).son,'Serbest atış girdi');const L=[P(1,2,true),P(2,2,true),P(1,2,false),P(2,2,true)];assert.equal(ATISY(ATIS(L,3),true).top,'1/2 isabet')});
test('EuroLeague: kaynak sıra vermezse sıradan sayılır, toplam yazılmaz',()=>{const L=[P(0,0,false),P(0,0,true)];assert.deepEqual(ATISY(ATIS(L,1),true),{on:'2. serbest atış',son:'2. serbest atış girdi',top:''})});
const{SAPMA,SURE,AKIS}=m.exports;
test('oyun süresi',()=>{assert.equal(SURE(3,'4:03',720),1440+477);assert.equal(SURE(5,'5:00',720),2880);assert.equal(SURE(1,'42.5',720),677.5);assert.equal(SURE(3,'',720),null)});
test('Bucks - 76ers: öbür kaynak bir basketi iki kez saydı, NBA 74 yazıyor',()=>{const S=SAPMA(),t=(q,z)=>SURE(q,z,720);S.espn('x',[67,73],t(3,'4:15'),[[19,29],[32,24],[16,20]]);S.obur('x',[67,73],[[19,29],[32,24],[16,20]],t(3,'4:15'));
  assert.deepEqual(S.obur('x',[71,73],[[19,29],[32,24],[20,20]],t(3,'4:03')).s,[71,73]);S.espn('x',[69,73],t(3,'4:03'));S.espn('x',[69,76],t(3,'3:53'));S.espn('x',[69,76],t(3,'3:40'));
  const r=S.obur('x',[71,76],[[19,29],[32,24],[20,23]],t(3,'3:38'));assert.deepEqual(r.s,[69,76]);assert.deepEqual(r.o,[[19,29],[32,24],[18,23]]);assert.ok(r.dz);
  // yeni sayı gecikmeden geçer, fark korunur
  assert.deepEqual(S.obur('x',[74,76],[[19,29],[32,24],[23,23]],t(3,'3:36')).s,[72,76]);
  // maç biterken ESPN'in sonucu yazılır
  S.espn('x',[100,110],null,[],true);assert.deepEqual(S.obur('x',[102,110],[],null).s,[100,110])});
test('öbür kaynak yalnızca hızlıysa dokunulmaz',()=>{const S=SAPMA();S.obur('x',[10,8],[],100);S.obur('x',[12,8],[],120);S.espn('x',[10,8],118);S.espn('x',[10,8],121);S.espn('x',[12,8],123);assert.deepEqual(S.obur('x',[12,8],[],125).s,[12,8]);assert.deepEqual(S.fark('x'),[0,0])});
test('ESPN basketi sonradan eklerse fark geri alınır',()=>{const S=SAPMA();S.obur('x',[10,8],[],100);S.espn('x',[8,8],115);assert.deepEqual(S.obur('x',[10,8],[],116).s,[8,8]);S.espn('x',[10,8],130);assert.deepEqual(S.obur('x',[10,8],[],131).s,[10,8]);S.obur('x',[10,8],[],160);assert.deepEqual(S.fark('x'),[0,0]);assert.deepEqual(S.obur('x',[12,8],[],165).s,[12,8])});
test('sayı akışında iki kez yazılan basket çıkar, skorlar ESPN ile aynı olur',()=>{const O=[{gir:true,ev:true,n:2,s:[69,73],t:1917},{gir:true,ev:false,n:2,s:[69,75],t:1927},{gir:true,ev:true,n:3,s:[72,76],t:1944}],L=[[3,1944,0,'Herro',74,76],[2,1927,1,'Barlow',71,75],[2,1917,0,'Burries',71,73],[2,1917,0,'Burries',69,73]];assert.deepEqual(AKIS(L,O,p=>p.t).map(q=>q.slice(3)),[['Herro',72,76],['Barlow',69,75],['Burries',69,73]])});
