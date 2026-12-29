import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSystemPool, poisson, tail} from './sistem-havuzu.mjs';

test('Poisson dağılımı ve üst kuyruk olasılığı tutarlı', () => {
  assert.equal(poisson(0, 0), 1);
  assert.ok(Math.abs(tail(0, 1)) < 1e-12);
  assert.ok(tail(3, 2) > tail(3, 5));
});

test('sistem havuzu yalnızca izin verilen özel marketleri döndürür', () => {
  const now = Date.now();
  const matches = Array.from({length: 10}, (_, i) => ({
    id: 'm' + i, s: 'fut', t: now + 3_600_000 + i * 60_000,
    l: [1.8 + i * .04, 1.25 + i * .03]
  }));
  const pool = buildSystemPool(matches, {now, limit: 12});
  const allowed = /^(sp21|sp12|bh15|bhkg|g6|g45|sc_\d-\d_\d-\d)$/;
  assert.ok(pool.length > 0);
  assert.ok(pool.every(x => allowed.test(x.k) && x.p > 0 && x.p < 1 && x.ad));
  assert.equal(new Set(pool.map(x => x.id)).size, pool.length);
  assert.ok(pool.some(x => x.k.startsWith('sc_')));
});

test('başlamış veya futbol dışı maç havuza girmez', () => {
  const now = Date.now();
  const pool = buildSystemPool([
    {id:'old',s:'fut',t:now-1000,l:[1.5,1.2]},
    {id:'basket',s:'bas',t:now+3600000,l:[1.5,1.2]}
  ], {now});
  assert.deepEqual(pool, []);
});
