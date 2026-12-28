import test from 'node:test';
import assert from 'node:assert/strict';
import {adayDogrula,tekliSec,kombinSec} from './market-secim.mjs';

const simdi = 1_800_000_000_000;
const aday = (macId, oran, p, extra={}) => ({
  macId, market:'goals', secim:'2.5 ust', oran, p,
  kaynak:'test-book', guncelleme:simdi, ...extra
});

test('tekli secim 1.30 altini ve negatif degeri eler', () => {
  const r=tekliSec([aday('a',1.29,.9),aday('b',1.8,.65),aday('c',1.7,.4)],{simdi});
  assert.equal(r.length,1);
  assert.equal(r[0].macId,'b');
});

test('tekli secim bayat oran verisini eler', () => {
  assert.equal(tekliSec([aday('a',1.8,.7,{guncelleme:simdi-120_000})],{simdi}).length,0);
});

test('kombinde her ayak 1.25 ve uzeri olmali', () => {
  const r=kombinSec([aday('a',1.24,.9),aday('b',1.5,.8),aday('c',1.6,.8)],{
    adet:2,minToplamOran:2,maxToplamOran:3,minGetiri:0,simdi
  });
  assert.ok(r);
  assert.ok(r.ayaklar.every(x=>x.oran>=1.25));
});

test('aynı mac ve korelasyon grubu kombinlenmez', () => {
  const r=kombinSec([
    aday('a',1.8,.8,{correlationKey:'same'}),
    aday('b',1.8,.8,{correlationKey:'same'}),
    aday('c',1.8,.8)
  ],{adet:2,minToplamOran:2,maxToplamOran:4,minGetiri:0,simdi});
  assert.ok(r);
  assert.deepEqual(new Set(r.ayaklar.map(x=>x.correlationKey)).size,2);
});
