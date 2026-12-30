import test from 'node:test';
import assert from 'node:assert/strict';
import {adayDogrula,tekliSec,kombinSec,oranGruplari} from './market-secim.mjs';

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


test('oran gruplari yalniz pozitif beklentili ve fiyat araligina uyan secimleri alir', () => {
  const a=[
    {macId:'a',secim:'home',oran:1.55,p:.72},
    {macId:'b',secim:'away',oran:1.62,p:.68},
    {macId:'c',secim:'over',oran:2.05,p:.55},
    {macId:'d',secim:'under',oran:2.4,p:.46},
    {macId:'e',secim:'home',oran:3.1,p:.38},
    {macId:'f',secim:'away',oran:1.4,p:.60},
    {macId:'bad',secim:'home',oran:2.0,p:.35}
  ];
  const r=oranGruplari(a,{limit:10});
  assert.equal(r.length,3);
  assert.ok(r[0].picks.every(x=>x.oran>=1.30&&x.oran<1.80&&x.edge>=.025));
  assert.ok(r[1].picks.every(x=>x.oran>=1.70&&x.oran<3.00&&x.edge>=.025));
  assert.ok(r[2].picks.every(x=>x.oran>=2.30&&x.oran<6.00&&x.edge>=.025));
  assert.ok(r.every(g=>g.picks.every(x=>new Set(x.legs.map(y=>y.macId)).size===x.legs.length)));
  assert.ok(r.flatMap(g=>g.picks).every(x=>!x.legs.some(y=>y.macId==='bad')));
});

test('oran gruplari yeterli aday yoksa 10 sayisini doldurmak icin tahmin uydurmaz', () => {
  const r=oranGruplari([{macId:'a',secim:'home',oran:1.5,p:.72}],{limit:10});
  assert.equal(r[0].picks.length,1);
  assert.equal(r[1].picks.length,0);
  assert.equal(r[2].picks.length,0);
});

test('oran gruplari kombinde ayni maci iki kez kullanmaz', () => {
  const r=oranGruplari([
    {macId:'a',secim:'home',oran:1.8,p:.7},
    {macId:'a',secim:'over',oran:1.8,p:.7},
    {macId:'b',secim:'away',oran:1.8,p:.7},
    {macId:'c',secim:'home',oran:1.8,p:.7}
  ],{limit:10});
  for(const g of r) for(const x of g.picks)
    assert.equal(new Set(x.legs.map(y=>y.macId)).size,x.legs.length);
});

test('oran grupları: futbol da girer, aynı maçta iki ters taraf çıkmaz',()=>{const o=(id,k,p,oran,s)=>({id,k,p,oran,s}),g=oranGruplari([o('n1','0',.6,1.9,'bas'),o('n2','2',.55,2,'bas')],{futbol:[o('f1','0',.5,1.85,'fut'),o('f1','2',.3,3.1,'fut'),o('f2','a3',.6,1.6,'fut')]});const L=g.flatMap(x=>x.picks.flatMap(p=>p.legs));assert.ok(L.some(x=>x.s==='fut'));const f=L.filter(x=>x.macId==='f1');assert.equal(new Set(f.map(x=>x.secim)).size,1)});

test('aynı maç günde yalnız bir listede: gruplarda da tek kullanım',()=>{const o=(id,k,p,oran)=>({id,k,p,oran,s:'bas'}),g=oranGruplari([o('a','0',.7,1.5),o('b','2',.68,1.5),o('c','0',.66,1.6),o('d','0',.64,1.7),o('a','H+4.5',.6,1.9),o('b','A+4.5',.58,1.9)],{limit:10,maxMacKullanim:1}),ids=g.flatMap(x=>x.picks.flatMap(p=>p.legs.map(l=>l.macId)));assert.ok(ids.length);assert.equal(new Set(ids).size,ids.length)});
