import test from 'node:test';import assert from 'node:assert/strict';import {coz,tuttu,isle,ozet} from './canliolc.mjs';
const A=['Real Madrid','Real Madrid B'],s=(t,r,iy)=>tuttu(coz(t,A),r,iy);
test('piyasalar doğru sonuçlanır',()=>{
  for(const[t,r,b]of[['Karşılıklı gol VAR',[1,1],1],['Karşılıklı gol YOK',[1,1],0],['2.5 gol üst',[2,1],1],['2.5 gol alt',[2,1],0],['Maç toplam 160,5 sayı alt',[80,80],1],['Real Madrid kazanır',[2,1],1],['Real Madrid B kazanır',[2,1],0],['Beraberlik',[1,1],1],
    ['Real Madrid -1,5 handikap',[2,1],0],['Real Madrid B +1,5 handikap',[2,1],1],['Real Madrid B +1,5 set handikap',[3,1],0],['Real Madrid B 0,5 gol altı',[2,0],1],['Real Madrid 1,5 gol üstü',[2,0],1],['Real Madrid toplam 84,5 sayı alt',[90,70],0]])assert.equal(s(t,r),b,t)});
test('ilk yarı yalnızca ilk yarı skoruyla',()=>{assert.equal(s('İlk yarı 0,5 gol üstü',[2,1]),null);assert.equal(s('İlk yarı 0,5 gol üstü',[2,1],[0,0]),0)});
test('sonucu olmayan maç işaretlenmez, eskiyince sonuçsuz kalır',()=>{const k=z=>({i:'a',z,t:A,o:[['Real Madrid kazanır',.7,'sonuc',null]]}),n=Date.now(),X=[k(n)],Y=[k(n-6*864e5)];isle(X,{});isle(Y,{});assert.equal(X[0].o[0][3],null);assert.equal(Y[0].o[0][3],-1);isle(X,{a:{r:[1,0]}});assert.equal(X[0].o[0][3],1);
  const o=ozet([...X,...Y]);assert.equal(o.n,1);assert.equal(o.sonucsuz,1);assert.deepEqual(o.dilim['70-80'],{n:1,tuttu:1,beklenen:70,gercek:100})});
