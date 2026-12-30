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
// gerçek kayıt: Young Africans - Azam, 79 ve 80. dakikalar bozuk
const y={l:[[66,62,66,47,44],[68,65,69,47,46],[69,66,69,48,46],[71,66,69,48,46],[72,71,69,53,46],[73,72,70,54,47],[76,73,71,56,49],[77,73,71,56,49],[79,91,79,50,45],[80,91,79,50,45],[81,74,71,56,50],[83,74,71,57,50],[84,77,72,60,50],[85,77,73,60,52],[87,80,75,61,54],[88,81,77,62,56],[90,118,105,63,63]]};
test('bozuk dakikada yazılmaz, sonrasında ona bakılmaz',()=>{const k=n=>({l:y.l.filter(r=>r[0]<=n)});assert.equal(H(k(79),79),null);assert.equal(H(k(80),80),null);assert.equal(H(k(81),81),null);assert.deepEqual(H(k(83),83).t,[3,3]);assert.deepEqual(H(k(90),90).t,[7,14])});
