import test from 'node:test';
import assert from 'node:assert/strict';
import './baski.js';
const H=globalThis.BASKI_HESAP;
// gerçek kayıt: Hapoel Haifa - Maccabi Netanya, 30 Aralık 2026
const g={l:[[3,2,6,0,2],[5,6,7,5,2],[8,9,14,5,8],[9,12,22,6,8],[10,13,25,6,9],[12,13,29,6,13],[13,15,31,7,15],[14,15,32,7,17],[16,15,33,7,18],[17,21,35,9,19],[18,22,37,11,20],[19,23,37,13,20]],k:[[13,0,1,0,0],[19,1,1,0,0]]};
test('son 10 dakikanın farkı',()=>assert.deepEqual(H(g,20),{t:[7,12],k:[1,1],y:-1}));
test('kayıt bayatsa yazılmaz',()=>assert.equal(H(g,30),null));
test('10 dakika öncesi yoksa yazılmaz',()=>{assert.equal(H({l:g.l.slice(-4)},19),null);assert.equal(H({l:[],k:[]},19),null);assert.equal(H(null,19),null)});
test('uzun boşlukta yazılmaz',()=>assert.equal(H({l:[[3,0,0,0,0],[30,9,9,9,2]]},30),null));
test('baskılı takım',()=>assert.equal(H({l:[[10,0,0,2,2],[20,9,9,9,3]]},20).y,0));
test('sayı geri düşerse yazılmaz',()=>assert.equal(H({l:[[10,0,0,9,2],[20,9,9,7,3]]},20),null));
