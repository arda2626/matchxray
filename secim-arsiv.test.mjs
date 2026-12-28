import test from 'node:test';
import assert from 'node:assert/strict';
import {arsivKontrol} from './secim-arsiv.mjs';

const archive=(n,home,draw,away,over,btts)=>({hep:{'50,25':[n,home,draw,away,over,btts]}});

test('same 1X2 odds profile rejects a market only when archive evidence is clearly below break-even',()=>{
  const a=archive(1000,400,300,300,450,420);
  const r=arsivKontrol([2,4,4],'0',1.5,a);
  assert.equal(r.applied,true);
  assert.equal(r.reject,true);
  assert.equal(r.n,1000);
});
test('archive can validate 2.5 goals and BTTS using the same odds profile',()=>{
  const a=archive(1000,500,250,250,700,650);
  assert.equal(arsivKontrol([2,4,4],'ust',1.5,a).reject,false);
  assert.equal(arsivKontrol([2,4,4],'kg',1.5,a).reject,false);
});
test('under 2.5 and double chance use the matching archived outcome counts',()=>{
  const a=archive(1000,500,250,250,700,650);
  assert.equal(arsivKontrol([2,4,4],'a2',2.5,a).reject,true);
  assert.equal(arsivKontrol([2,4,4],'d0',1.4,a).reject,false);
});
test('unsupported markets and insufficient archive samples are not filtered',()=>{
  const a=archive(50,20,15,15,25,20);
  assert.equal(arsivKontrol([2,4,4],'o3',2,a),null);
  assert.equal(arsivKontrol([2,4,4],'0',1.5,a).applied,false);
});
test('invalid or incomplete 1X2 prices do not produce an archive verdict',()=>{
  const a=archive(1000,400,300,300,450,420);
  assert.equal(arsivKontrol([2,null,4],'0',1.5,a),null);
});
